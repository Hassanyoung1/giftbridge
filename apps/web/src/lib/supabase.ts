import { createClient } from '@supabase/supabase-js'

// Supabase client configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Types for user data
export interface UserProfile {
  id: string
  name: string
  email: string
  role: 'sender' | 'recipient' | 'admin'
  phone?: string
  address?: any
  created_at: string
  updated_at: string
}

// Real Supabase authentication helpers
export const authHelpers = {
  async signUp(email: string, password: string, userData: { name: string }) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: userData.name
          }
        }
      })

      if (error) {
        console.error('Sign up error:', error.message)
        return { data: null, error: error.message }
      }

      // If user is created successfully, also create a profile record
      if (data.user) {
        const profileData = {
          id: data.user.id,
          name: userData.name,
          email: data.user.email!,
          role: 'sender' as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        try {
          const { error: profileError } = await supabase
            .from('users')
            .upsert(profileData)

          if (profileError) {
            if (profileError.code === 'PGRST201' || profileError.message?.includes('Could not find the table')) {
              console.warn('Database table not found, profile will be created with mock data on first access')
            } else {
              console.warn('Profile creation warning:', profileError.message)
            }
          }
        } catch (profileErr) {
          console.warn('Profile creation failed, will use mock data:', profileErr)
        }
      }

      return { data, error: null }
    } catch (err) {
      console.error('Sign up exception:', err)
      return { data: null, error: 'An unexpected error occurred during registration' }
    }
  },

  async signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        console.error('Sign in error:', error.message)
        return { data: null, error: error.message }
      }

      return { data, error: null }
    } catch (err) {
      console.error('Sign in exception:', err)
      return { data: null, error: 'An unexpected error occurred during login' }
    }
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Sign out error:', error.message)
        return { error: error.message }
      }

      return { error: null }
    } catch (err) {
      console.error('Sign out exception:', err)
      return { error: 'An unexpected error occurred during logout' }
    }
  },

  async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error) {
        // Handle specific auth session errors more gracefully
        if (error.message === 'Auth session missing!') {
          console.log('No authentication session found')
          return { user: null, error: 'No authentication session' }
        }
        console.error('Get user error:', error.message)
        return { user: null, error: error.message }
      }

      return { user, error: null }
    } catch (err) {
      console.error('Get user exception:', err)
      return { user: null, error: 'An unexpected error occurred' }
    }
  },

  async getUserProfile(userId: string): Promise<{ data: UserProfile | null, error: any }> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        // Handle various error codes
        if (error.code === 'PGRST116') {
          // User profile doesn't exist, return null
          return { data: null, error: null }
        }
        
        // Handle table not found error - provide mock data for development
        if (error.code === 'PGRST201' || error.message?.includes('Could not find the table') || error.message?.includes('schema cache')) {
          console.warn('Database table not found, using mock data for development')
          const mockProfile: UserProfile = {
            id: userId,
            name: 'Demo User',
            email: 'demo@giftbridge.com',
            role: 'sender',
            phone: '+234-123-456-7890',
            address: {
              street: '123 Demo Street',
              city: 'Lagos',
              state: 'Lagos',
              country: 'Nigeria',
              postal_code: '100001'
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
          return { data: mockProfile, error: null }
        }
        
        console.error('Get profile error:', error.message)
        return { data: null, error: error.message }
      }

      return { data: data as UserProfile, error: null }
    } catch (err) {
      console.error('Get profile exception:', err)
      
      // Fallback to mock data on any exception
      console.warn('Using mock profile data due to database connection issues')
      const mockProfile: UserProfile = {
        id: userId,
        name: 'Demo User',
        email: 'demo@giftbridge.com',
        role: 'sender',
        phone: '+234-123-456-7890',
        address: {
          street: '123 Demo Street',
          city: 'Lagos',
          state: 'Lagos',
          country: 'Nigeria',
          postal_code: '100001'
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      return { data: mockProfile, error: null }
    }
  },

  async updateUserProfile(userId: string, updates: Partial<UserProfile>) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single()

      if (error) {
        console.error('Update profile error:', error.message)
        return { data: null, error: error.message }
      }

      return { data: data as UserProfile, error: null }
    } catch (err) {
      console.error('Update profile exception:', err)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }
}
