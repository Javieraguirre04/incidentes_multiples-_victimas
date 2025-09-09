// app/page.tsx (Next.js 13+ App Router)
'use client'

import { supabase } from '@/lib/supabase'
import { useEffect } from 'react'

export default function HomePage() {
  useEffect(() => {
    const testConnection = async () => {
      // Reemplaza "profiles" por una tabla que exista en tu DB
      const { data, error } = await supabase.from('profiles').select('*').limit(1)

      if (error) {
        console.error('❌ Error conectando a Supabase:', error.message)
      } else {
        console.log('✅ ¡Conexión exitosa! Datos:', data)
      }
    }

    testConnection()
  }, [])

  return (
    <div>
      <h1>Conectando a Supabase...</h1>
      <p>Revisa la consola del navegador (F12 → Console)</p>
    </div>
  )
}
