import axios from 'axios'

// آدرس API - توجه: باید با آدرس سرور FastAPI شما مطابقت داشته باشد
const API_BASE_URL = 'http://172.17.17.10:8000' // آدرس سرور شما

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: false, // اگر CORS مشکل دارد، این را false نگه دارید
})

// متد کمکی برای دریافت user از localStorage
const getUserFromStorage = () => {
  try {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  } catch (error) {
    console.error('Error getting user from storage:', error)
    return null
  }
}

// تنظیم توکن در localStorage
const setUserInStorage = (userData) => {
  try {
    localStorage.setItem('user', JSON.stringify(userData))
  } catch (error) {
    console.error('Error saving user to storage:', error)
  }
}

// Interceptor برای اضافه کردن توکن به درخواست‌ها
api.interceptors.request.use(
  (config) => {
    const user = getUserFromStorage()
    
    if (user?.access_token) {
      config.headers.Authorization = `Bearer ${user.access_token}`
    }
    
    // برای آپلود فایل، Content-Type متفاوت است
    if (config.data instanceof FormData) {
      config.headers['Content-Type'] = 'multipart/form-data'
      // برای FormData نباید Content-Type را ست کنیم، اجازه دهید axios خودش تنظیم کند
      delete config.headers['Content-Type']
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor برای مدیریت پاسخ‌ها و خطاها
api.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    const originalRequest = error.config
    
    // اگر خطای 401 بود و قبلاً تلاش نکرده‌ایم
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const user = getUserFromStorage()
        
        if (user?.refresh_token) {
          // تلاش برای تازه‌سازی توکن
          const refreshResponse = await axios.post(
            `${API_BASE_URL}/accounts/refresh`,
            { refresh_token: user.refresh_token },
            {
              headers: {
                'Content-Type': 'application/json',
              }
            }
          )
          
          // ذخیره توکن‌های جدید
          const newUserData = {
            ...user,
            access_token: refreshResponse.data.access_token,
            refresh_token: refreshResponse.data.refresh_token,
            token_type: refreshResponse.data.token_type,
          }
          
          setUserInStorage(newUserData)
          
          // آپدیت هدر درخواست اصلی
          originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.access_token}`
          
          // تکرار درخواست اصلی
          return api(originalRequest)
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError)
        
        // پاک کردن اطلاعات کاربر
        localStorage.removeItem('user')
        
        // هدایت به صفحه login
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      }
    }
    
    // برای خطای 403 (دسترسی ممنوع)
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data)
    }
    
    // برای خطای CORS یا شبکه
    if (!error.response) {
      console.error('Network error or CORS issue:', error.message)
    }
    
    return Promise.reject(error)
  }
)

export default api