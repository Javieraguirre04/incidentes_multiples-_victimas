import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Layout } from '@/components/layout/Layout'
import { supabase } from '@/lib/supabase'
import {
  BarChart3,
  Play,
  FileText,
  Award,
  Clock,
  Target,
  TrendingUp,
  Users,
  Calendar,
  Activity
} from 'lucide-react'

interface UserStats {
  totalSessions: number
  averageScore: number
  totalTrainingTime: number
  totalScenariosCompleted: number
  achievements: Array<{
    id: string
    name: string
    description: string
  }>
  skillLevels: Record<string, {
    level: string
    averageScore: number
    totalAttempts: number
  }>
}

export function DashboardPage() {
  const { user, userProfile } = useAuth()
  const { showToast } = useToast()
  const [stats, setStats] = useState<UserStats | null>(null)
  const [recentSessions, setRecentSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userProfile) {
      loadUserStats()
    }
  }, [userProfile])

  const loadUserStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('get-user-stats', {
        body: { userId: userProfile?.id }
      })

      if (error) {
        throw error
      }

      setStats(data.data.statistics)
      setRecentSessions(data.data.recentSessions || [])
    } catch (error: any) {
      console.error('Error cargando estadísticas:', error)
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar las estadísticas'
      })
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  const quickActions = [
    {
      title: 'Entrenamiento Rápido',
      description: 'Inicia una sesión de entrenamiento inmediata',
      icon: Play,
      href: '/training',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      title: 'Ver Escenarios',
      description: 'Explora escenarios disponibles',
      icon: FileText,
      href: '/scenarios',
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      title: 'Importar Datos',
      description: 'Sube tus propios datos de accidentes',
      icon: Users,
      href: '/import',
      color: 'bg-purple-500 hover:bg-purple-600'
    }
  ]

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            ¡Bienvenido, {userProfile?.full_name || user?.email}!
          </h1>
          <p className="text-gray-600 mt-2">
            Continúa tu entrenamiento y mejora tus habilidades de triage
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <Link key={index} to={action.href}>
                <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-lg text-white ${action.color} group-hover:scale-110 transition-transform`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {action.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Sesiones Totales</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.totalSessions || 0}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Puntuación Promedio</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.averageScore?.toFixed(1) || '0.0'}%</p>
                </div>
                <div className="bg-green-100 p-3 rounded-lg">
                  <Target className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tiempo Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatTime(stats?.totalTrainingTime || 0)}</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Escenarios Completados</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.totalScenariosCompleted || 0}</p>
                </div>
                <div className="bg-orange-100 p-3 rounded-lg">
                  <FileText className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Sessions */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-blue-600" />
                  <span>Sesiones Recientes</span>
                </h3>
              </CardHeader>
              <CardContent>
                {recentSessions.length > 0 ? (
                  <div className="space-y-4">
                    {recentSessions.map((session, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">
                            {session.session_type === 'paramedic' ? 'Entrenamiento Paramédico' : 'Operador de Emergencias'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(session.start_time).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {session.score ? `${session.score}%` : 'En progreso'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {session.total_duration ? formatTime(session.total_duration) : '-'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">Aún no tienes sesiones de entrenamiento</p>
                    <Link to="/training">
                      <Button>
                        Iniciar Primera Sesión
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Achievements & Skills */}
          <div className="space-y-6">
            {/* Achievements */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold flex items-center space-x-2">
                  <Award className="h-5 w-5 text-yellow-600" />
                  <span>Logros</span>
                </h3>
              </CardHeader>
              <CardContent>
                {stats?.achievements && stats.achievements.length > 0 ? (
                  <div className="space-y-3">
                    {stats.achievements.slice(0, 3).map((achievement, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="bg-yellow-100 p-2 rounded-full">
                          <Award className="h-4 w-4 text-yellow-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {achievement.name}
                          </p>
                          <p className="text-xs text-gray-600">
                            {achievement.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Award className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Completa entrenamientos para desbloquear logros</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Skill Levels */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <span>Habilidades</span>
                </h3>
              </CardHeader>
              <CardContent>
                {stats?.skillLevels && Object.keys(stats.skillLevels).length > 0 ? (
                  <div className="space-y-4">
                    {Object.entries(stats.skillLevels).map(([protocol, skill]) => (
                      <div key={protocol}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-900">{protocol}</span>
                          <span className="text-sm text-gray-600 capitalize">{skill.level}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${skill.averageScore}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {skill.averageScore.toFixed(1)}% promedio ({skill.totalAttempts} intentos)
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <TrendingUp className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Completa entrenamientos para ver tu progreso</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}