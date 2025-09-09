import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useScenarios } from '@/hooks/useScenarios'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Layout } from '@/components/layout/Layout'
import {
  Plus,
  Play,
  MapPin,
  Users,
  Clock,
  AlertTriangle,
  Filter,
  Search,
  Calendar,
  Eye
} from 'lucide-react'

export function ScenariosPage() {
  const { scenarios, loading, generateScenario, getScenarioDetails } = useScenarios()
  const { showToast } = useToast()
  const [showGenerateModal, setShowGenerateModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedScenario, setSelectedScenario] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('')
  const [generationParams, setGenerationParams] = useState({
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    victimCount: '',
    location: '',
    accidentType: ''
  })
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerateScenario = async () => {
    setIsGenerating(true)
    try {
      const params: any = {
        difficulty: generationParams.difficulty
      }
      
      if (generationParams.victimCount) {
        params.victimCount = parseInt(generationParams.victimCount)
      }
      
      if (generationParams.location || generationParams.accidentType) {
        params.customParams = {}
        if (generationParams.location) {
          params.customParams.location = generationParams.location
        }
        if (generationParams.accidentType) {
          params.customParams.accident_type = generationParams.accidentType
        }
      }

      console.log('Iniciando generación de escenario con params:', params)
      const result = await generateScenario(params)
      console.log('Escenario generado exitosamente:', result)
      
      setShowGenerateModal(false)
      setGenerationParams({
        difficulty: 'medium',
        victimCount: '',
        location: '',
        accidentType: ''
      })
      
      showToast({
        type: 'success',
        title: 'Escenario generado',
        message: `Nuevo escenario creado con ${result?.scenario?.total_victims || '?'} víctimas`
      })
    } catch (error: any) {
      console.error('Error en handleGenerateScenario:', error)
      showToast({
        type: 'error',
        title: 'Error al generar escenario',
        message: error.message || 'Error desconocido. Revisa la consola para más detalles.'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleViewDetails = async (scenarioId: string) => {
    try {
      const details = await getScenarioDetails(scenarioId)
      setSelectedScenario(details)
      setShowDetailsModal(true)
    } catch (error: any) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los detalles del escenario'
      })
    }
  }

  const filteredScenarios = scenarios.filter(scenario => {
    const matchesSearch = scenario.scenario_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scenario.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scenario.accident_type?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesDifficulty = !difficultyFilter || scenario.difficulty_level === difficultyFilter
    
    return matchesSearch && matchesDifficulty
  })

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '🟢'
      case 'medium': return '🟡'
      case 'hard': return '🔴'
      default: return '⚪'
    }
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Escenarios de Entrenamiento</h1>
            <p className="text-gray-600 mt-2">
              Selecciona un escenario para practicar o genera uno nuevo
            </p>
          </div>
          
          <Button
            onClick={() => setShowGenerateModal(true)}
            className="mt-4 sm:mt-0"
          >
            <Plus className="h-4 w-4 mr-2" />
            Generar Escenario
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar escenarios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todas las dificultades</option>
                <option value="easy">Fácil</option>
                <option value="medium">Medio</option>
                <option value="hard">Difícil</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">
                {filteredScenarios.length} escenario{filteredScenarios.length !== 1 ? 's' : ''} encontrado{filteredScenarios.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Scenarios Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-xl h-64"></div>
              </div>
            ))}
          </div>
        ) : filteredScenarios.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredScenarios.map((scenario) => (
              <Card key={scenario.id} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {scenario.scenario_name}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(scenario.difficulty_level)}`}>
                      {getDifficultyIcon(scenario.difficulty_level)} {scenario.difficulty_level}
                    </span>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {scenario.description || 'Escenario de entrenamiento médico realista'}
                    </p>
                    
                    <div className="space-y-2">
                      {scenario.location && (
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span className="truncate">{scenario.location}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <Users className="h-4 w-4 mr-2" />
                        <span>{scenario.total_victims} víctimas</span>
                      </div>
                      
                      {scenario.accident_type && (
                        <div className="flex items-center text-sm text-gray-600">
                          <AlertTriangle className="h-4 w-4 mr-2" />
                          <span className="truncate">{scenario.accident_type}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>{new Date(scenario.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 pt-4">
                      <Link to={`/training?scenario=${scenario.id}`} className="flex-1">
                        <Button className="w-full" size="sm">
                          <Play className="h-4 w-4 mr-2" />
                          Entrenar
                        </Button>
                      </Link>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(scenario.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron escenarios</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || difficultyFilter 
                ? 'Ajusta los filtros para encontrar más escenarios'
                : 'Genera tu primer escenario para comenzar el entrenamiento'
              }
            </p>
            <Button onClick={() => setShowGenerateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Generar Primer Escenario
            </Button>
          </div>
        )}

        {/* Generate Scenario Modal */}
        <Modal
          isOpen={showGenerateModal}
          onClose={() => setShowGenerateModal(false)}
          title="Generar Nuevo Escenario"
          size="lg"
        >
          <div className="space-y-6">
            <p className="text-gray-600">
              Configura los parámetros para generar un escenario personalizado de entrenamiento
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dificultad
                </label>
                <select
                  value={generationParams.difficulty}
                  onChange={(e) => setGenerationParams(prev => ({
                    ...prev,
                    difficulty: e.target.value as 'easy' | 'medium' | 'hard'
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="easy">Fácil (3-5 víctimas)</option>
                  <option value="medium">Medio (6-10 víctimas)</option>
                  <option value="hard">Difícil (11-15 víctimas)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Víctimas (opcional)
                </label>
                <input
                  type="number"
                  min="3"
                  max="15"
                  value={generationParams.victimCount}
                  onChange={(e) => setGenerationParams(prev => ({
                    ...prev,
                    victimCount: e.target.value
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Automático según dificultad"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ubicación (opcional)
                </label>
                <input
                  type="text"
                  value={generationParams.location}
                  onChange={(e) => setGenerationParams(prev => ({
                    ...prev,
                    location: e.target.value
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: Avenida de la Castellana"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Accidente (opcional)
                </label>
                <select
                  value={generationParams.accidentType}
                  onChange={(e) => setGenerationParams(prev => ({
                    ...prev,
                    accidentType: e.target.value
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccionar automáticamente</option>
                  <option value="Colisión múltiple">Colisión múltiple</option>
                  <option value="Atropello masivo">Atropello masivo</option>
                  <option value="Vuelco de autobús">Vuelco de autobús</option>
                  <option value="Colisión frontal">Colisión frontal</option>
                  <option value="Alcance múltiple">Alcance múltiple</option>
                  <option value="Choque en cadena">Choque en cadena</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowGenerateModal(false)}
                disabled={isGenerating}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleGenerateScenario}
                loading={isGenerating}
              >
                Generar Escenario
              </Button>
            </div>
          </div>
        </Modal>

        {/* Scenario Details Modal */}
        <Modal
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          title={selectedScenario?.scenario_name || 'Detalles del Escenario'}
          size="xl"
        >
          {selectedScenario && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Información General</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Ubicación:</strong> {selectedScenario.location || 'No especificada'}</div>
                    <div><strong>Distrito:</strong> {selectedScenario.district || 'No especificado'}</div>
                    <div><strong>Tipo de Accidente:</strong> {selectedScenario.accident_type || 'No especificado'}</div>
                    <div><strong>Condiciones Meteorológicas:</strong> {selectedScenario.weather_condition || 'No especificadas'}</div>
                    <div><strong>Hora:</strong> {selectedScenario.time_of_day || 'No especificada'}</div>
                    <div><strong>Total de Víctimas:</strong> {selectedScenario.total_victims}</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Descripción</h4>
                  <p className="text-sm text-gray-600">
                    {selectedScenario.description || 'Escenario de entrenamiento médico realista basado en datos reales de accidentes.'}
                  </p>
                </div>
              </div>
              
              {selectedScenario.victims && selectedScenario.victims.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Víctimas del Escenario</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedScenario.victims.map((victim: any, index: number) => (
                      <div key={victim.id} className="border border-gray-200 rounded-lg p-3">
                        <div className="font-medium text-sm mb-2">Víctima #{victim.victim_number}</div>
                        <div className="space-y-1 text-xs text-gray-600">
                          <div><strong>Edad:</strong> {victim.age_range || 'N/A'}</div>
                          <div><strong>Género:</strong> {victim.gender || 'N/A'}</div>
                          <div><strong>Tipo:</strong> {victim.person_type || 'N/A'}</div>
                          <div><strong>Lesiones:</strong> {victim.injury_severity || 'N/A'}</div>
                          <div><strong>Vehículo:</strong> {victim.vehicle_type || 'N/A'}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDetailsModal(false)}
                >
                  Cerrar
                </Button>
                <Link to={`/training?scenario=${selectedScenario.id}`}>
                  <Button>
                    <Play className="h-4 w-4 mr-2" />
                    Entrenar con este Escenario
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </Layout>
  )
}