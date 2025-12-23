import React from 'react'
import { Box, Container, Paper, Typography, useTheme } from '@mui/material'
import { useAuth } from '../context/AuthContext'

const AuthLayout = ({ children }) => {
  const { theme } = useAuth()
  const muiTheme = useTheme()

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        backgroundImage: theme === 'dark' 
          ? 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)'
          : 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: theme === 'dark'
            ? 'radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.1) 0%, transparent 50%)'
            : 'radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.05) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.05) 0%, transparent 50%)',
          zIndex: 0,
        },
      }}
    >
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={theme === 'dark' ? 0 : 8}
          sx={{
            p: 4,
            borderRadius: 4,
            bgcolor: 'background.paper',
            border: theme === 'dark' ? '1px solid' : 'none',
            borderColor: 'divider',
            boxShadow: theme === 'dark' ? '0 10px 40px rgba(0, 0, 0, 0.3)' : undefined,
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #8b5cf6 30%, #a78bfa 90%)',
                backgroundClip: 'text',
                textFillColor: 'transparent',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              مدیریت فروشگاه
            </Typography>
            <Typography variant="body1" color="text.secondary">
              به پنل مدیریت فروشگاه خوش آمدید
            </Typography>
          </Box>
          
          {children}
          
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} سیستم مدیریت فروشگاه. تمامی حقوق محفوظ است.
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}

export default AuthLayout