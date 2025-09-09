import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { 
  Stethoscope, 
  Users, 
  Activity, 
  Award, 
  ChevronRight,
  Shield,
  Clock,
  Target
} from 'lucide-react'

export function HomePage() {
  const features = [
    {
      icon: Users,
      title: 'Escenarios Realistas',
      description: 'Entrenamiento basado en datos reales de accidentes con múltiples víctimas'
    },
    {
      icon: Activity,
      title: 'Protocolos Médicos',
      description: 'Practica con protocolos START, JumpSTART y SALT validados internacionalmente'
    },
    {
      icon: Clock,
      title: 'Tiempo Real',
      description: 'Simulación en tiempo real con signos vitales dinámicos y condiciones cambiantes'
    },
    {
      icon: Target,
      title: 'Evaluación Inmediata',
      description: 'Retroalimentación instantánea y análisis detallado de tu desempeño'
    },
    {
      icon: Shield,
      title: 'Certificación',
      description: 'Sistema de evaluación compatible con estándares internacionales de paramédicos'
    },
    {
      icon: Award,
      title: 'Progreso Personalizado',
      description: 'Seguimiento de tu evolución con estadísticas y logros personalizados'
    }
  ]

  const stats = [
    { number: '10,000+', label: 'Escenarios Disponibles' },
    { number: '25+', label: 'Protocolos Médicos' },
    { number: '95%', label: 'Mejora en Tiempo de Respuesta' },
    { number: '500+', label: 'Profesionales Entrenados' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="bg-blue-100 p-4 rounded-full">
                <Stethoscope className="h-16 w-16 text-blue-600" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Sistema de Entrenamiento
              <span className="block text-blue-600">Para Paramédicos</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Entrena con escenarios realistas de accidentes con múltiples víctimas. 
              Mejora tus habilidades de triage y toma de decisiones en situaciones críticas.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Comenzar Entrenamiento
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              
              <Link to="/demo">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Ver Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-blue-100">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Funcionalidades Avanzadas
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Todo lo que necesitas para convertirte en un experto en manejo de emergencias médicas
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <div className="bg-blue-100 p-3 rounded-lg">
                        <Icon className="h-6 w-6 text-blue-600" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {feature.title}
                      </h3>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            ¿Listo para Mejorar tus Habilidades?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Únete a cientos de profesionales que ya están entrenando con nuestro sistema avanzado
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Registrarse Gratis
              </Button>
            </Link>
            
            <Link to="/contact">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-blue-600">
                Contactar Ventas
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <Stethoscope className="h-8 w-8 text-blue-400" />
                <span className="text-xl font-bold">ParamedicSim</span>
              </div>
              <p className="text-gray-400 mb-4">
                Plataforma líder en entrenamiento de paramédicos con simulaciones realistas 
                basadas en datos reales de emergencias médicas.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Producto</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/features" className="hover:text-white transition-colors">Funcionalidades</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition-colors">Precios</Link></li>
                <li><Link to="/demo" className="hover:text-white transition-colors">Demo</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Soporte</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/help" className="hover:text-white transition-colors">Centro de Ayuda</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contacto</Link></li>
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacidad</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ParamedicSim. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}