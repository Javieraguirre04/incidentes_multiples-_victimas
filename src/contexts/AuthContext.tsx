import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'
import type { Tables } from '@/lib/supabase'

interface AuthContextType {
  user: User | null
  userProfile: Tables<'users'> | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<any>
  signUp: (email: string, password: string, fullName: string, role: string, institution?: string, experienceLevel?: string) => Promise<any>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Tables<'users'>>) => Promise<any>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<Tables<'users'> | null>(null)
  const [loading, setLoading] = useState(true)

  // Cargar usuario al montar
  useEffect(() => {
    async function loadUser() {
      setLoading(true)
      try {
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
        
        if (user) {
          await loadUserProfile(user.id)
        }
      } finally {
        setLoading(false)
      }
    }
    loadUser()

    // Configurar listener de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user || null)
        if (session?.user) {
          await loadUserProfile(session.user.id)
        } else {
          setUserProfile(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  async function loadUserProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('auth_user_id', userId)
        .maybeSingle()

      if (error) {
        console.error('Error cargando perfil de usuario:', error)
        return
      }

      setUserProfile(data)
    } catch (error) {
      console.error('Error cargando perfil de usuario:', error)
    }
  }

  async function signIn(email: string, password: string) {
    console.log('AuthContext: Intentando login con:', { email })
    try {
      const result = await supabase.auth.signInWithPassword({ email, password })
      console.log('AuthContext: Resultado del login:', { 
        success: !result.error, 
        error: result.error?.message,
        user: result.data.user?.email 
      })
      return result
    } catch (error) {
      console.error('AuthContext: Error en signIn:', error)
      throw error
    }
  }

  async function signUp(email: string, password: string, fullName: string, role: string, institution?: string, experienceLevel?: string) {
    console.log('AuthContext: Intentando registro con:', { email, fullName, role })
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })

      console.log('AuthContext: Respuesta de auth.signUp:', { 
        success: !error, 
        error: error?.message,
        user: data.user?.email 
      })

      if (error) {
        return { data, error }
      }

      // Crear perfil de usuario
      if (data.user) {
        console.log('AuthContext: Creando perfil de usuario')
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            auth_user_id: data.user.id,
            email,
            full_name: fullName,
            role,
            institution: institution || null,
            experience_level: experienceLevel || null
          })

        if (profileError) {
          console.error('AuthContext: Error creando perfil de usuario:', profileError)
        } else {
          console.log('AuthContext: Perfil de usuario creado exitosamente')
        }
      }

      return { data, error }
    } catch (error) {
      console.error('AuthContext: Error en signUp:', error)
      throw error
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  async function updateProfile(updates: Partial<Tables<'users'>>) {
    if (!user || !userProfile) {
      throw new Error('Usuario no autenticado')
    }

    const { data, error } = await supabase
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('auth_user_id', user.id)
      .select()
      .maybeSingle()

    if (error) {
      console.error('Error actualizando perfil:', error)
      throw error
    }

    setUserProfile(data)
    return data
  }

  const value = {
    user,
    userProfile,
    loading,
    signIn,
    signUp,
    signOut,
    updateProfile
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider')
  }
  return context
}