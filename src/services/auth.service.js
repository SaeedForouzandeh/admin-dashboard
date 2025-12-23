import api from './api'

const authService = {
  // ثبت‌نام کاربر جدید
  register: async (userData) => {
    try {
      const response = await api.post('/accounts/new-user', userData)
      return response.data
    } catch (error) {
      console.error('Error registering user:', error)
      throw error
    }
  },

  // ورود کاربر
  login: async (credentials) => {
    try {
      const response = await api.post('/accounts/login', credentials)
      return response.data
    } catch (error) {
      console.error('Error logging in:', error)
      throw error
    }
  },

  // تازه‌سازی توکن دسترسی
  refreshToken: async (refreshToken) => {
    try {
      const response = await api.post('/accounts/refresh', {
        refresh_token: refreshToken
      })
      return response.data
    } catch (error) {
      console.error('Error refreshing token:', error)
      throw error
    }
  },

  // دریافت اطلاعات کاربر جاری
  getCurrentUser: async () => {
    try {
      const response = await api.get('/accounts/current_user')
      return response.data
    } catch (error) {
      console.error('Error getting current user:', error)
      throw error
    }
  },

  // خروج کاربر
  logout: async () => {
    try {
      const response = await api.post('/accounts/logout')
      return response.data
    } catch (error) {
      console.error('Error logging out:', error)
      throw error
    }
  },
}

export default authService