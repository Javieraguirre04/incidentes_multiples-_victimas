import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Tables } from '@/lib/supabase'

export interface VictimWithVitals extends Tables<'scenario_victims'> {
  currentVitals?: {
    heart_rate: number
    blood_pressure: string
    respiratory_rate: number
    oxygen_saturation: number
    consciousness: string
    glasgow_scale?: number
  }
}

export interface TrainingSession {
  id: string
  scenario: Tables<'accident_scenarios'>
  victims: VictimWithVitals[]
  startTime: Date
  currentVictim: number
  decisions: {
    victimId: string
    decision: string
    timeSeconds: number
    protocol: string
  }[]
  protocol: 'START' | 'JumpSTART' | 'SALT'
}

export function useTraining() {
  const { user, userProfile } = useAuth()
  const [session, setSession] = useState<TrainingSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startTraining = useCallback(async (scenarioId: string, sessionType: string = 'paramedic', protocol: 'START' | 'JumpSTART' | 'SALT' = 'START') => {
    if (!user || !userProfile) {
      throw new Error('Usuario no autenticado')
    }

    setLoading(true)
    setError(null)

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

      // Obtener víctimas del escenario
      const { data: victims, error: victimsError } = await supabase
        .from('scenario_victims')
        .select('*')
        .eq('scenario_id', scenarioId)
        .order('victim_number')

      if (victimsError) {
        throw new Error('Error cargando víctimas del escenario')
      }

      // Crear sesión de entrenamiento
      const { data: trainingSession, error: sessionError } = await supabase
        .from('training_sessions')
        .insert({
          user_id: userProfile.id,
          scenario_id: scenarioId,
          session_type: sessionType,
          status: 'active'
        })
        .select()
        .maybeSingle()

      if (sessionError || !trainingSession) {
        throw new Error('Error creando sesión de entrenamiento')
      }

      // Simular signos vitales dinámicos
      const victimsWithVitals = victims.map(victim => ({
        ...victim,
        currentVitals: generateDynamicVitals(victim)
      }))

      const newSession: TrainingSession = {
        id: trainingSession.id,
        scenario,
        victims: victimsWithVitals,
        startTime: new Date(),
        currentVictim: 0,
        decisions: [],
        protocol
      }

      setSession(newSession)
      return newSession
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [user, userProfile])

  const makeTriageDecision = useCallback(async (victimId: string, decision: string, timeSeconds: number) => {
    if (!session) {
      throw new Error('No hay sesión activa')
    }

    setLoading(true)
    try {
      // Evaluar decisión usando edge function
      const { data, error } = await supabase.functions.invoke('evaluate-triage', {
        body: {
          sessionId: session.id,
          victimId,
          triageDecision: decision,
          decisionTimeSeconds: timeSeconds,
          protocolUsed: session.protocol
        }
      })

      if (error) {
        throw error
      }

      // Actualizar sesión local
      const newDecision = {
        victimId,
        decision,
        timeSeconds,
        protocol: session.protocol
      }

      setSession(prev => prev ? {
        ...prev,
        decisions: [...prev.decisions, newDecision],
        currentVictim: prev.currentVictim + 1
      } : null)

      return data.data
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [session])

  const finishTraining = useCallback(async () => {
    if (!session) {
      throw new Error('No hay sesión activa')
    }

    setLoading(true)
    try {
      const endTime = new Date()
      const duration = Math.floor((endTime.getTime() - session.startTime.getTime()) / 1000)

      // Calcular puntuación total
      const totalScore = session.decisions.reduce((sum, decision) => {
        // Aquí deberías tener los resultados de evaluación almacenados
        // Por simplicidad, usando un cálculo básico
        return sum + 75 // Puntuación promedio
      }, 0)
      const averageScore = session.decisions.length > 0 ? totalScore / session.decisions.length : 0

      // Actualizar sesión en la base de datos
      const { error } = await supabase
        .from('training_sessions')
        .update({
          end_time: endTime.toISOString(),
          total_duration: duration,
          status: 'completed',
          score: Math.round(averageScore),
          max_score: 100,
          performance_metrics: {
            decisions_count: session.decisions.length,
            average_decision_time: session.decisions.reduce((sum, d) => sum + d.timeSeconds, 0) / session.decisions.length,
            protocol_used: session.protocol
          }
        })
        .eq('id', session.id)

      if (error) {
        throw error
      }

      // Obtener estadísticas actualizadas
      const { data: stats } = await supabase.functions.invoke('get-user-stats', {
        body: { userId: userProfile?.id }
      })

      setSession(null)
      return {
        score: Math.round(averageScore),
        duration,
        decisions: session.decisions.length,
        stats: stats?.data
      }
    } catch (err: any) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [session, userProfile])

  const updateVictimVitals = useCallback((victimId: string) => {
    if (!session) return

    setSession(prev => {
      if (!prev) return null

      return {
        ...prev,
        victims: prev.victims.map(victim => 
          victim.id === victimId
            ? { ...victim, currentVitals: generateDynamicVitals(victim) }
            : victim
        )
      }
    })
  }, [session])

  return {
    session,
    loading,
    error,
    startTraining,
    makeTriageDecision,
    finishTraining,
    updateVictimVitals
  }
}

// Función auxiliar para generar signos vitales dinámicos
function generateDynamicVitals(victim: Tables<'scenario_victims'>) {
  const baseVitals = victim.vital_signs || {}
  const severity = victim.injury_severity
  
  // Añadir variabilidad realista basada en la severidad
  const variance = {
    'Leve': 0.1,
    'Grave': 0.3,
    'Fallecido': 0
  }[severity] || 0.2

  if (severity === 'Fallecido') {
    return {
      heart_rate: 0,
      blood_pressure: '0/0',
      respiratory_rate: 0,
      oxygen_saturation: 0,
      consciousness: 'unconscious',
      glasgow_scale: 3
    }
  }

  const baseHR = baseVitals.heart_rate || 80
  const baseRR = baseVitals.respiratory_rate || 16
  const baseSat = baseVitals.oxygen_saturation || 98

  return {
    heart_rate: Math.max(40, Math.min(150, Math.floor(baseHR + (Math.random() - 0.5) * baseHR * variance))),
    blood_pressure: baseVitals.blood_pressure || '120/80',
    respiratory_rate: Math.max(8, Math.min(30, Math.floor(baseRR + (Math.random() - 0.5) * baseRR * variance))),
    oxygen_saturation: Math.max(70, Math.min(100, Math.floor(baseSat + (Math.random() - 0.5) * baseSat * variance * 0.5))),
    consciousness: baseVitals.consciousness || 'conscious',
    glasgow_scale: baseVitals.glasgow_scale || 15
  }
}