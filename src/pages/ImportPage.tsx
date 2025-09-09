import React, { useState, useRef } from 'react'
import { useScenarios } from '@/hooks/useScenarios'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Layout } from '@/components/layout/Layout'
import {
  Upload,
  FileText,
  CheckCircle,
  AlertTriangle,
  Download,
  Info,
  Database
} from 'lucide-react'

export function ImportPage() {
  const { importData, loading } = useScenarios()
  const { showToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResult, setUploadResult] = useState<any>(null)

  const supportedFormats = [
    {
      format: 'CSV',
      description: 'Archivos separados por comas con encabezados',
      icon: FileText,
      example: 'accidentes_madrid_2023.csv'
    },
    {
      format: 'JSON',
      description: 'Archivos de datos estructurados en formato JSON',
      icon: Database,
      example: 'datos_emergencias.json'
    },
    {
      format: 'XML',
      description: 'Archivos XML con estructura de datos de accidentes',
      icon: FileText,
      example: 'incidentes.xml'
    }
  ]

  const requiredFields = [
    'num_expediente / incident_id',
    'fecha / date',
    'hora / time',
    'localizacion / location',
    'tipo_accidente / accident_type',
    'lesividad / injury_severity',
    'edad / age_range',
    'sexo / gender',
    'tipo_persona / person_type'
  ]

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return

    const file = files[0]
    const maxSize = 10 * 1024 * 1024 // 10MB
    
    if (file.size > maxSize) {
      showToast({
        type: 'error',
        title: 'Archivo demasiado grande',
        message: 'El archivo no puede superar los 10MB'
      })
      return
    }

    const allowedTypes = ['.csv', '.json', '.xml']
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(fileExtension)) {
      showToast({
        type: 'error',
        title: 'Formato no soportado',
        message: 'Solo se permiten archivos CSV, JSON y XML'
      })
      return
    }

    try {
      setUploadProgress(0)
      
      // Simular progreso de carga
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const result = await importData(file)
      
      clearInterval(progressInterval)
      setUploadProgress(100)
      setUploadResult(result)
      
      showToast({
        type: 'success',
        title: '¡Importación exitosa!',
        message: `Se procesaron ${result.processedRecords} registros y se crearon ${result.processedScenarios} escenarios`
      })
    } catch (error: any) {
      showToast({
        type: 'error',
        title: 'Error de importación',
        message: error.message || 'No se pudo procesar el archivo'
      })
    } finally {
      setUploadProgress(0)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const downloadSampleFile = () => {
    // Create sample CSV content
    const sampleData = `num_expediente;fecha;hora;localizacion;distrito;tipo_accidente;estado_meteorológico;tipo_vehiculo;tipo_persona;rango_edad;sexo;lesividad;coordenada_x_utm;coordenada_y_utm;positiva_alcohol;positiva_droga
2024S000001;01/01/2024;14:30:00;Avenida de la Castellana, 123;CHAMARTÍN;Colisión múltiple;Despejado;Turismo;Conductor;De 35 a 39 años;Hombre;Grave;441500;4475000;N;NULL
2024S000001;01/01/2024;14:30:00;Avenida de la Castellana, 123;CHAMARTÍN;Colisión múltiple;Despejado;Turismo;Pasajero;De 30 a 34 años;Mujer;Leve;441500;4475000;N;NULL
2024S000001;01/01/2024;14:30:00;Avenida de la Castellana, 123;CHAMARTÍN;Colisión múltiple;Despejado;Motocicleta;Conductor;De 25 a 29 años;Hombre;Grave;441500;4475000;N;NULL`

    const blob = new Blob([sampleData], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'ejemplo_datos_accidentes.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Importar Datos de Accidentes</h1>
          <p className="text-gray-600 mt-2">
            Sube tus propios datos de accidentes para generar escenarios de entrenamiento personalizados
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Area */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <h2 className="text-xl font-semibold flex items-center space-x-2">
                  <Upload className="h-5 w-5 text-blue-600" />
                  <span>Subir Archivo</span>
                </h2>
              </CardHeader>
              
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                    isDragOver
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="flex flex-col items-center space-y-4">
                    <div className={`p-4 rounded-full ${
                      isDragOver ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <Upload className={`h-8 w-8 ${
                        isDragOver ? 'text-blue-600' : 'text-gray-400'
                      }`} />
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Arrastra y suelta tu archivo aquí
                      </h3>
                      <p className="text-gray-600 mb-4">
                        o haz clic para seleccionar archivo
                      </p>
                    </div>
                    
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={loading}
                    >
                      Seleccionar Archivo
                    </Button>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.json,.xml"
                      onChange={(e) => handleFileSelect(e.target.files)}
                      className="hidden"
                    />
                    
                    <p className="text-xs text-gray-500">
                      Formatos soportados: CSV, JSON, XML (máx. 10MB)
                    </p>
                  </div>
                </div>
                
                {/* Upload Progress */}
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Procesando archivo...</span>
                      <span className="text-sm text-gray-500">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                
                {/* Upload Result */}
                {uploadResult && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <h4 className="font-medium text-green-900">Importación Completada</h4>
                    </div>
                    <div className="text-sm text-green-800 space-y-1">
                      <p>Registros procesados: <strong>{uploadResult.processedRecords}</strong></p>
                      <p>Escenarios creados: <strong>{uploadResult.processedScenarios}</strong></p>
                      <p className="mt-2 text-green-700">{uploadResult.message}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Information Panel */}
          <div className="space-y-6">
            {/* Supported Formats */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span>Formatos Soportados</span>
                </h3>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {supportedFormats.map((format, index) => {
                    const Icon = format.icon
                    return (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="bg-blue-100 p-2 rounded">
                          <Icon className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{format.format}</div>
                          <div className="text-sm text-gray-600">{format.description}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            Ej: {format.example}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadSampleFile}
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Descargar Ejemplo CSV
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Required Fields */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold flex items-center space-x-2">
                  <Info className="h-5 w-5 text-blue-600" />
                  <span>Campos Requeridos</span>
                </h3>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-2">
                  {requiredFields.map((field, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      <span className="text-sm text-gray-700">{field}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                    <div className="text-xs text-yellow-800">
                      <strong>Nota:</strong> Los campos pueden tener nombres en español o inglés. 
                      El sistema detectará automáticamente el formato.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Usage Instructions */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold">Instrucciones de Uso</h3>
              </CardHeader>
              
              <CardContent>
                <ol className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start space-x-2">
                    <span className="bg-blue-100 text-blue-800 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium">1</span>
                    <span>Prepara tus datos en formato CSV, JSON o XML</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="bg-blue-100 text-blue-800 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium">2</span>
                    <span>Asegúrate de incluir los campos requeridos</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="bg-blue-100 text-blue-800 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium">3</span>
                    <span>Sube el archivo usando el área de carga</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="bg-blue-100 text-blue-800 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium">4</span>
                    <span>El sistema generará escenarios automáticamente</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="bg-blue-100 text-blue-800 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium">5</span>
                    <span>Encuentra los nuevos escenarios en la sección correspondiente</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}