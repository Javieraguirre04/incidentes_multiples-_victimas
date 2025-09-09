import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useScenarios } from '@/hooks/useScenarios'
import { useTraining } from '@/hooks/useTraining'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Layout } from '@/components/layout/Layout'
import {
  Play,
  Clock,
  Heart,
  Activity,
  Thermometer,
  User,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  Timer
} from 'lucide-react'

export function TrainingPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { getScenarioDetails } = useScenarios()
  const { startTraining, makeTriageDecision, finishTraining, session, updateVictimVitals } = useTraining()
  const { showToast } = useToast()
  
  const [selectedScenario, setSelectedScenario] = useState<any>(null)
  const [showScenarioSelector, setShowScenarioSelector] = useState(false)
  const [selectedProtocol, setSelectedProtocol] = useState<'START' | 'JumpSTART' | 'SALT'>('START')
  const [currentVictimTime, setCurrentVictimTime] = useState(0)
  const [showResultModal, setShowResultModal] = useState(false)
  const [sessionResult, setSessionResult] = useState<any>(null)
  const [selectedDecision, setSelectedDecision] = useState('')
  
  const scenarioId = searchParams.get('scenario')
  
  useEffect(() => {
    if (scenarioId) {
      loadScenario(scenarioId)
    } else {
      setShowScenarioSelector(true)
    }
  }, [scenarioId])
  
  // Timer for current victim
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (session && session.currentVictim < session.victims.length) {
      interval = setInterval(() => {
        setCurrentVictimTime(prev => prev + 1)
        
        // Update vital signs every 30 seconds
        if (currentVictimTime % 30 === 0) {
          const currentVictim = session.victims[session.currentVictim]
          if (currentVictim) {
            updateVictimVitals(currentVictim.id)
          }
        }
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [session, currentVictimTime, updateVictimVitals])
  
  const loadScenario = async (id: string) => {
    try {
      const scenario = await getScenarioDetails(id)
      setSelectedScenario(scenario)
    } catch (error: any) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo cargar el escenario'
      })
    }
  }
  
  const handleStartTraining = async () => {
    if (!selectedScenario) return
    
    try {
      await startTraining(selectedScenario.id, 'paramedic', selectedProtocol)
      setCurrentVictimTime(0)
      showToast({
        type: 'success',
        title: 'Entrenamiento iniciado',
        message: `Usando protocolo ${selectedProtocol}`
      })
    } catch (error: any) {
      showToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'No se pudo iniciar el entrenamiento'
      })
    }
  }
  
  const handleTriageDecision = async () => {
    if (!session || !selectedDecision) return
    
    const currentVictim = session.victims[session.currentVictim]
    if (!currentVictim) return
    
    try {
      const result = await makeTriageDecision(
        currentVictim.id,
        selectedDecision,
        currentVictimTime
      )
      
      setSelectedDecision('')
      setCurrentVictimTime(0)
      
      // Show feedback
      showToast({
        type: result.evaluation.score >= 70 ? 'success' : 'warning',
        title: `Puntuación: ${result.evaluation.score}/100`,
        message: result.evaluation.feedback
      })
      
      // Check if training is complete
      if (session.currentVictim >= session.victims.length - 1) {
        const finalResult = await finishTraining()
        setSessionResult(finalResult)
        setShowResultModal(true)
      }
    } catch (error: any) {
      showToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Error al procesar la decisión'
      })
    }
  }
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'red': return 'bg-red-500 hover:bg-red-600'
      case 'yellow': return 'bg-yellow-500 hover:bg-yellow-600'
      case 'green': return 'bg-green-500 hover:bg-green-600'
      case 'black': return 'bg-gray-800 hover:bg-gray-900'
      default: return 'bg-gray-500 hover:bg-gray-600'
    }
  }
  
  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'red': return 'Rojo - Urgente'
      case 'yellow': return 'Amarillo - Urgente Diferido'
      case 'green': return 'Verde - Leve'
      case 'black': return 'Negro - Fallecido/Expectante'
      default: return priority
    }
  }
  
  if (showScenarioSelector) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Iniciar Entrenamiento</h1>
            <p className="text-gray-600 mb-8">
              Selecciona un escenario desde la página de escenarios para comenzar tu entrenamiento
            </p>
            <Button onClick={() => navigate('/scenarios')}>
              Ver Escenarios Disponibles
            </Button>
          </div>
        </div>
      </Layout>
    )
  }
  
  if (!session && selectedScenario) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardHeader>
              <h1 className="text-2xl font-bold text-gray-900">{selectedScenario.scenario_name}</h1>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Información del Escenario</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div><strong>Ubicación:</strong> {selectedScenario.location}</div>
                      <div><strong>Tipo:</strong> {selectedScenario.accident_type}</div>
                      <div><strong>Víctimas:</strong> {selectedScenario.total_victims}</div>
                      <div><strong>Dificultad:</strong> {selectedScenario.difficulty_level}</div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Seleccionar Protocolo</h3>
                    <div className="space-y-2">
                      {['START', 'JumpSTART', 'SALT'].map((protocol) => (
                        <label key={protocol} className="flex items-center">
                          <input
                            type="radio"
                            name="protocol"
                            value={protocol}
                            checked={selectedProtocol === protocol}
                            onChange={(e) => setSelectedProtocol(e.target.value as any)}
                            className="mr-2"
                          />
                          <span className="text-sm">
                            <strong>{protocol}</strong> - {
                              protocol === 'START' ? 'Adultos (Simple Triage And Rapid Treatment)' :
                              protocol === 'JumpSTART' ? 'Pediátrico (Modificación para niños)' :
                              'SALT (Sort, Assess, Lifesaving, Transport)'
                            }
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Instrucciones</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Evalúa cada víctima siguiendo el protocolo seleccionado</li>
                    <li>• Toma decisiones rápidas pero precisas</li>
                    <li>• Los signos vitales pueden cambiar durante la evaluación</li>
                    <li>• Serás evaluado en precisión y tiempo de respuesta</li>
                  </ul>
                </div>
                
                <div className="flex justify-center">
                  <Button size="lg" onClick={handleStartTraining}>
                    <Play className="h-5 w-5 mr-2" />
                    Iniciar Entrenamiento
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    )
  }
  
  if (!session) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando entrenamiento...</p>
          </div>
        </div>
      </Layout>
    )
  }
  
  const currentVictim = session.victims[session.currentVictim]
  const isTrainingComplete = session.currentVictim >= session.victims.length
  
  if (isTrainingComplete) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Entrenamiento Completado!</h2>
              <p className="text-gray-600 mb-6">Has evaluado todas las víctimas del escenario</p>
              <Button onClick={() => navigate('/dashboard')}>Volver al Dashboard</Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    )
  }
  
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {session.scenario.scenario_name}
            </h1>
            <div className="text-sm text-gray-600">
              Protocolo: <strong>{session.protocol}</strong>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(session.currentVictim / session.victims.length) * 100}%` }}
            ></div>
          </div>
          
          <div className="flex justify-between text-sm text-gray-600">
            <span>Víctima {session.currentVictim + 1} de {session.victims.length}</span>
            <span>Tiempo: {formatTime(currentVictimTime)}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Victim Information */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    Víctima #{currentVictim?.victim_number}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <Timer className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {formatTime(currentVictimTime)}
                    </span>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Información Básica</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        <span><strong>Edad:</strong> {currentVictim?.age_range}</span>
                      </div>
                      <div><strong>Género:</strong> {currentVictim?.gender}</div>
                      <div><strong>Tipo:</strong> {currentVictim?.person_type}</div>
                      <div><strong>Vehículo:</strong> {currentVictim?.vehicle_type}</div>
                      {currentVictim?.alcohol_positive && (
                        <div className="text-red-600">⚠️ Alcohol detectado</div>
                      )}
                      {currentVictim?.drug_positive && (
                        <div className="text-red-600">⚠️ Drogas detectadas</div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Signos Vitales</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Heart className="h-4 w-4 mr-2 text-red-500" />
                        <span><strong>FC:</strong> {currentVictim?.currentVitals?.heart_rate} lpm</span>
                      </div>
                      <div className="flex items-center">
                        <Activity className="h-4 w-4 mr-2 text-blue-500" />
                        <span><strong>PA:</strong> {currentVictim?.currentVitals?.blood_pressure} mmHg</span>
                      </div>
                      <div className="flex items-center">
                        <Thermometer className="h-4 w-4 mr-2 text-green-500" />
                        <span><strong>FR:</strong> {currentVictim?.currentVitals?.respiratory_rate} rpm</span>
                      </div>
                      <div><strong>SatO2:</strong> {currentVictim?.currentVitals?.oxygen_saturation}%</div>
                      <div><strong>Conciencia:</strong> {currentVictim?.currentVitals?.consciousness}</div>
                      {currentVictim?.currentVitals?.glasgow_scale && (
                        <div><strong>Glasgow:</strong> {currentVictim?.currentVitals?.glasgow_scale}/15</div>
                      )}
                    </div>
                  </div>
                </div>
                
                {currentVictim?.injury_description && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Descripción de Lesiones</h4>
                    <p className="text-sm text-gray-700">{currentVictim.injury_description}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Triage Decision */}
          <div>
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Decisión de Triage</h3>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Selecciona la prioridad de triage para esta víctima:
                  </p>
                  
                  <div className="space-y-2">
                    {['red', 'yellow', 'green', 'black'].map((priority) => (
                      <button
                        key={priority}
                        onClick={() => setSelectedDecision(priority)}
                        className={`w-full p-3 rounded-lg text-white font-medium transition-all ${
                          selectedDecision === priority
                            ? getPriorityColor(priority) + ' ring-2 ring-offset-2 ring-blue-500'
                            : getPriorityColor(priority)
                        }`}
                      >
                        {getPriorityLabel(priority)}
                      </button>
                    ))}
                  </div>
                  
                  <Button
                    onClick={handleTriageDecision}
                    disabled={!selectedDecision}
                    className="w-full"
                  >
                    Confirmar Decisión
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                  
                  <div className="text-xs text-gray-500 space-y-1">
                    <div><strong>Rojo:</strong> Crítico, necesita atención inmediata</div>
                    <div><strong>Amarillo:</strong> Urgente, puede esperar poco tiempo</div>
                    <div><strong>Verde:</strong> Leve, puede esperar</div>
                    <div><strong>Negro:</strong> Fallecido o sin posibilidad de supervivencia</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Results Modal */}
        <Modal
          isOpen={showResultModal}
          onClose={() => {
            setShowResultModal(false)
            navigate('/dashboard')
          }}
          title="Resultados del Entrenamiento"
          size="lg"
        >
          {sessionResult && (
            <div className="space-y-6">
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                  sessionResult.score >= 80 ? 'bg-green-100' : sessionResult.score >= 60 ? 'bg-yellow-100' : 'bg-red-100'
                }`}>
                  {sessionResult.score >= 80 ? (
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  ) : sessionResult.score >= 60 ? (
                    <AlertTriangle className="h-8 w-8 text-yellow-600" />
                  ) : (
                    <XCircle className="h-8 w-8 text-red-600" />
                  )}
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Puntuación: {sessionResult.score}/100
                </h3>
                
                <p className="text-gray-600">
                  {sessionResult.score >= 80 ? '¡Excelente trabajo!' :
                   sessionResult.score >= 60 ? 'Buen trabajo, sigue practicando' :
                   'Necesitas más práctica'}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{sessionResult.decisions}</div>
                  <div className="text-sm text-gray-600">Decisiones</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{Math.floor(sessionResult.duration / 60)}m</div>
                  <div className="text-sm text-gray-600">Tiempo Total</div>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <Button variant="outline" onClick={() => navigate('/scenarios')} className="flex-1">
                  Entrenar Otro Escenario
                </Button>
                <Button onClick={() => navigate('/dashboard')} className="flex-1">
                  Ver Dashboard
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </Layout>
  )
}