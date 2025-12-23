import React, { useState } from 'react'
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  IconButton,
  InputAdornment,
  Paper,
  CircularProgress,
  useTheme,
  useMediaQuery,
} from '@mui/material'
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Person as PersonIcon,
  Lock as LockIcon,
  Login as LoginIcon,
} from '@mui/icons-material'
import { useAuth } from '../../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const { login, error: authError, setError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isTablet = useMediaQuery(theme.breakpoints.down('md'))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    
    if (!username.trim()) {
      setError('لطفاً نام کاربری را وارد کنید')
      return
    }
    
    if (!password) {
      setError('لطفاً رمز عبور را وارد کنید')
      return
    }
    
    setLoading(true)
    
    try {
      await login({
        username: username.trim(),
        password: password
      })
      
      const from = location.state?.from?.pathname || '/'
      navigate(from, { replace: true })
    } catch (err) {
      console.error('Login failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleTogglePassword = () => {
    setShowPassword(!showPassword)
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: isMobile ? 1 : 2,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: theme.palette.mode === 'dark' 
            ? 'radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.15) 0%, transparent 50%)'
            : 'radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.08) 0%, transparent 50%)',
          zIndex: 0,
        },
      }}
    >
      <Paper
        elevation={isMobile ? 1 : 3}
        sx={{
          p: isMobile ? 2 : isTablet ? 3 : 4,
          width: '100%',
          maxWidth: 400,
          borderRadius: 2,
          zIndex: 1,
          backdropFilter: 'blur(10px)',
          backgroundColor: theme.palette.mode === 'dark' 
            ? 'rgba(30, 41, 59, 0.8)' 
            : 'rgba(255, 255, 255, 0.9)',
          border: theme.palette.mode === 'dark' 
            ? '1px solid rgba(255, 255, 255, 0.1)' 
            : '1px solid rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isMobile ? 2 : 6,
          },
        }}
      >
        {/* هدر */}
        <Box sx={{ textAlign: 'center', mb: isMobile ? 2 : 4 }}>
          <Box
            sx={{
              width: isMobile ? 48 : 64,
              height: isMobile ? 48 : 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
            }}
          >
            <LoginIcon 
              sx={{ 
                fontSize: isMobile ? 24 : 32,
                color: 'white',
              }} 
            />
          </Box>
          
          <Typography
            variant={isMobile ? "h5" : "h4"}
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #8b5cf6 30%, #3b82f6 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              lineHeight: 1.2,
            }}
          >
            پنل مدیریت
          </Typography>
          
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: isMobile ? '0.875rem' : '1rem' }}
          >
            لطفاً برای ادامه وارد شوید
          </Typography>
        </Box>

        {/* خطا */}
        {authError && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              borderRadius: 2,
              fontSize: isMobile ? '0.75rem' : '0.875rem',
            }}
            onClose={() => setError(null)}
          >
            {authError}
          </Alert>
        )}

        {/* فرم */}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          {/* فیلد نام کاربری */}
          <TextField
            fullWidth
            label="نام کاربری"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            margin="normal"
            disabled={loading}
            size={isMobile ? "small" : "medium"}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon 
                    sx={{ 
                      color: 'text.secondary',
                      fontSize: isMobile ? 18 : 20 
                    }} 
                  />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                fontSize: isMobile ? '0.875rem' : '1rem',
                '&:hover fieldset': {
                  borderColor: 'primary.main',
                },
                '&.Mui-focused fieldset': {
                  borderWidth: 2,
                },
              },
              '& .MuiInputLabel-root': {
                fontSize: isMobile ? '0.875rem' : '1rem',
              },
            }}
          />

          {/* فیلد رمز عبور */}
          <TextField
            fullWidth
            label="رمز عبور"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            margin="normal"
            disabled={loading}
            size={isMobile ? "small" : "medium"}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon 
                    sx={{ 
                      color: 'text.secondary',
                      fontSize: isMobile ? 18 : 20 
                    }} 
                  />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton 
                    onClick={handleTogglePassword} 
                    edge="end"
                    disabled={loading}
                    sx={{ 
                      color: 'text.secondary',
                      p: isMobile ? 0.5 : 1,
                    }}
                  >
                    {showPassword ? 
                      <VisibilityOffIcon fontSize={isMobile ? "small" : "medium"} /> : 
                      <VisibilityIcon fontSize={isMobile ? "small" : "medium"} />
                    }
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                fontSize: isMobile ? '0.875rem' : '1rem',
                '&:hover fieldset': {
                  borderColor: 'primary.main',
                },
                '&.Mui-focused fieldset': {
                  borderWidth: 2,
                },
              },
              '& .MuiInputLabel-root': {
                fontSize: isMobile ? '0.875rem' : '1rem',
              },
            }}
          />

          {/* دکمه ورود */}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            size={isMobile ? "medium" : "large"}
            disabled={loading}
            startIcon={loading ? 
              <CircularProgress size={isMobile ? 16 : 20} color="inherit" /> : 
              <LoginIcon fontSize={isMobile ? "small" : "medium"} />
            }
            sx={{
              mt: 3,
              mb: 2,
              py: isMobile ? 1 : 1.5,
              borderRadius: 2,
              fontWeight: 'bold',
              fontSize: isMobile ? '0.875rem' : '1rem',
              background: 'linear-gradient(45deg, #8b5cf6 30%, #3b82f6 90%)',
              boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
              '&:hover': {
                background: 'linear-gradient(45deg, #7c3aed 30%, #2563eb 90%)',
                transform: 'translateY(-1px)',
                boxShadow: '0 6px 16px rgba(139, 92, 246, 0.4)',
              },
              '&:active': {
                transform: 'translateY(0)',
              },
              '&:disabled': {
                background: 'linear-gradient(45deg, #9ca3af 30%, #d1d5db 90%)',
                transform: 'none',
                boxShadow: 'none',
              },
              transition: 'all 0.2s ease',
            }}
          >
            {loading ? 'در حال ورود...' : 'ورود به سیستم'}
          </Button>

          {/* لینک ثبت‌نام */}
          <Box sx={{ 
            textAlign: 'center', 
            mt: 3,
            pt: 3,
            borderTop: 1,
            borderColor: 'divider',
          }}>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ fontSize: isMobile ? '0.75rem' : '0.875rem' }}
            >
              حساب کاربری ندارید؟{' '}
              <Button
                component="a"
                href="#"
                variant="text"
                size="small"
                sx={{
                  color: 'primary.main',
                  fontWeight: 'medium',
                  fontSize: isMobile ? '0.75rem' : '0.875rem',
                  p: 0,
                  minWidth: 'auto',
                  '&:hover': {
                    color: 'primary.dark',
                    backgroundColor: 'transparent',
                  },
                }}
                onClick={(e) => {
                  e.preventDefault()
                  navigate('/register')
                }}
              >
                ایجاد حساب جدید
              </Button>
            </Typography>
          </Box>

          {/* فوتر */}
          <Box sx={{ 
            mt: 4, 
            textAlign: 'center',
            opacity: 0.7,
          }}>
            <Typography 
              variant="caption" 
              color="text.secondary"
              sx={{ 
                fontSize: isMobile ? '0.625rem' : '0.75rem',
                display: 'block',
              }}
            >
              سیستم مدیریت فروشگاه
            </Typography>
            <Typography 
              variant="caption" 
              color="text.secondary"
              sx={{ 
                fontSize: isMobile ? '0.625rem' : '0.75rem',
                display: 'block',
              }}
            >
              نسخه ۱.۰.۰
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* دکمه تغییر تم در گوشه */}
      <Box
        sx={{
          position: 'absolute',
          top: isMobile ? 16 : 24,
          right: isMobile ? 16 : 24,
          zIndex: 2,
        }}
      >
        <Button
          variant="outlined"
          size="small"
          sx={{
            borderRadius: 2,
            fontSize: isMobile ? '0.625rem' : '0.75rem',
            p: isMobile ? '4px 8px' : '6px 12px',
            minWidth: 'auto',
          }}
          onClick={() => {
            // می‌توانید این را به toggleTheme متصل کنید
            console.log('تغییر تم')
          }}
        >
          {theme.palette.mode === 'dark' ? '🌙' : '☀️'}
        </Button>
      </Box>
    </Box>
  )
}

export default Login