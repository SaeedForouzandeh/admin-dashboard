import React, { createContext, useState, useContext, useEffect } from 'react'
import authService from '../services/auth.service'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [theme, setTheme] = useState('dark')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // بازیابی اطلاعات از localStorage
  useEffect(() => {
    // بازیابی theme
    const savedTheme = localStorage.getItem('theme') || 'dark'
    setTheme(savedTheme)
    document.body.className = `${savedTheme}-theme`

    // بازیابی user
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
        
        // بررسی اعتبار توکن (می‌توانید پیچیده‌تر کنید)
        // برای سادگی، فقط وجود توکن را بررسی می‌کنیم
        if (!parsedUser.access_token) {
          localStorage.removeItem('user')
          setUser(null)
        }
      } catch (e) {
        console.error('Error parsing saved user:', e)
        localStorage.removeItem('user')
      }
    }
    
    setLoading(false)
  }, [])

  // ورود به سیستم
  const login = async (credentials) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await authService.login(credentials)
      
      const userData = {
        username: credentials.username,
        access_token: response.access_token,
        refresh_token: response.refresh_token,
        token_type: response.token_type,
        timestamp: new Date().toISOString()
      }
      
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      
      return userData
    } catch (error) {
      console.error('Login error:', error)
      
      let errorMessage = 'خطا در ورود به سیستم'
      if (error.response) {
        if (error.response.status === 401) {
          errorMessage = 'نام کاربری یا رمز عبور اشتباه است'
        } else if (error.response.status === 0) {
          errorMessage = 'خطا در ارتباط با سرور. لطفاً اینترنت خود را بررسی کنید.'
        } else {
          errorMessage = error.response.data?.detail || 'خطا در سرور'
        }
      } else if (error.request) {
        errorMessage = 'سرور پاسخ نمی‌دهد. لطفاً بعداً تلاش کنید.'
      }
      
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // ثبت‌نام
  const register = async (userData) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await authService.register(userData)
      return response
    } catch (error) {
      console.error('Register error:', error)
      
      let errorMessage = 'خطا در ثبت‌نام'
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail
      }
      
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // خروج
  const logout = async () => {
    try {
      if (user?.access_token) {
        await authService.logout()
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      localStorage.removeItem('user')
      setError(null)
    }
  }

  // تازه‌سازی توکن
  const refreshToken = async () => {
    try {
      if (!user?.refresh_token) {
        throw new Error('No refresh token available')
      }
      
      const response = await authService.refreshToken(user.refresh_token)
      
      const updatedUser = {
        ...user,
        access_token: response.access_token,
        refresh_token: response.refresh_token,
        token_type: response.token_type,
        timestamp: new Date().toISOString()
      }
      
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))
      
      return updatedUser.access_token
    } catch (error) {
      console.error('Token refresh failed:', error)
      logout()
      throw error
    }
  }

  // دریافت اطلاعات کاربر
  const getCurrentUserInfo = async () => {
    try {
      const response = await authService.getCurrentUser()
      return response
    } catch (error) {
      console.error('Error getting current user:', error)
      throw error
    }
  }

  // تغییر تم
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.body.className = `${newTheme}-theme`
  }

  const value = {
    user,
    login,
    register,
    logout,
    refreshToken,
    getCurrentUserInfo,
    theme,
    toggleTheme,
    isAuthenticated: !!user?.access_token,
    loading,
    error,
    setError,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}