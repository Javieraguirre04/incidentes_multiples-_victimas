import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Tables } from '@/lib/supabase'

export interface ScenarioWithVictims extends Tables<'accident_scenarios'> {
  victims?: Tables<'scenario_victims'>[]
  victim_count?: number
}

export function useScenarios() {
  const { user, userProfile } = useAuth()
  const [scenarios, setScenarios] = useState<ScenarioWithVictims[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadScenarios = useCallback(async (filters?: {
    difficulty?: string
    createdBy?: string
    limit?: number
  }) => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('accident_scenarios')
        .select(`
          *,
          victims:scenario_victims(count)
        `)
        .order('created_at', { ascending: false })

      if (filters?.difficulty) {
        query = query.eq('difficulty_level', filters.difficulty)
      }

      if (filters?.createdBy) {
        query = query.eq('created_by', filters.createdBy)
      }

      if (filters?.limit) {
        query = query.limit(filters.limit)
      }

      const { data, error } = await query

      if (error) {
        throw error
      }

      // Procesar datos para incluir conteo de víctimas
      const scenariosWithCounts = data.map(scenario => ({
        ...scenario,
        victim_count: scenario.victims?.[0]?.count || 0
      }))

      setScenarios(scenariosWithCounts)
      return scenariosWithCounts
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const generateScenario = useCallback(async (params: {
    difficulty?: 'easy' | 'medium' | 'hard'
    victimCount?: number
    customParams?: any
  }) => {
    if (!user || !userProfile) {
      throw new Error('Usuario no autenticado')
    }

    setLoading(true)
    setError(null)

    try {
      console.log('Generando escenario con parámetros:', {
        userId: userProfile.id,
        difficulty: params.difficulty || 'medium',
        victimCount: params.victimCount,
        customParams: params.customParams
      })

      const { data, error } = await supabase.functions.invoke('generate-scenario', {
        body: {
          userId: userProfile.id,
          difficulty: params.difficulty || 'medium',
          victimCount: params.victimCount,
          customParams: params.customParams
        }
      })

      console.log('Respuesta de la función:', { data, error })

      if (error) {
        console.error('Error en la función edge:', error)
        throw new Error(`Error en generación: ${error.message || 'Error desconocido'}`)
      }

      if (!data || !data.data) {
        throw new Error('Respuesta inválida del servidor')
      }

      // Recargar escenarios para incluir el nuevo
      await loadScenarios()

      return data.data
    } catch (err: any) {
      console.error('Error completo en generateScenario:', err)
      const errorMessage = err.message || 'Error desconocido al generar escenario'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [user, userProfile, loadScenarios])

  const getScenarioDetails = useCallback(async (scenarioId: string) => {
    setLoading(true)
    try {
      // Obtener escenario
      const { data: scenario, error: scenarioError } = await supabase
        .from('accident_scenarios')
        .select('*')
        .eq('id', scenarioId)
        .maybeSingle()

      if (scenarioError || !scenario) {
        throw new Error('Escenario no encontrado')
      }

      // Obtener víctimas
      const { data: victims, error: victimsError } = await supabase
        .from('scenario_victims')
        .select('*')
        .eq('scenario_id', scenarioId)
        .order('victim_number')

      if (victimsError) {
        throw new Error('Error cargando víctimas del escenario')
      }

      const scenarioWithVictims: ScenarioWithVictims = {
        ...scenario,
        victims,
        victim_count: victims.length
      }

      return scenarioWithVictims
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const importData = useCallback(async (file: File) => {
    if (!user || !userProfile) {
      throw new Error('Usuario no autenticado')
    }

    setLoading(true)
    setError(null)

    try {
      // Leer archivo
      const fileContent = await readFileContent(file)
      const fileType = getFileType(file.name)

      // Procesar datos usando edge function
      const { data, error } = await supabase.functions.invoke('process-data-import', {
        body: {
          fileData: fileContent,
          fileName: file.name,
          fileType,
          userId: userProfile.id
        }
      })

      if (error) {
        throw error
      }

      // Recargar escenarios
      await loadScenarios()

      return data.data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [user, userProfile, loadScenarios])

  // Cargar escenarios al montar
  useEffect(() => {
    if (userProfile) {
      loadScenarios({ limit: 20 })
    }
  }, [userProfile, loadScenarios])

  return {
    scenarios,
    loading,
    error,
    loadScenarios,
    generateScenario,
    getScenarioDetails,
    importData
  }
}

// Funciones auxiliares
function readFileContent(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

function getFileType(fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase()
  switch (extension) {
    case 'csv':
      return 'csv'
    case 'json':
      return 'json'
    case 'xml':
      return 'xml'
    default:
      return 'unknown'
  }
}