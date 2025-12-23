import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material'
import { AuthProvider, useAuth } from '../context/AuthContext'
import { darkTheme, lightTheme } from '../styles/theme'

// Layouts
import AdminLayout from '../layouts/AdminLayout'
import AuthLayout from '../layouts/AuthLayout'

// Pages
import Dashboard from '../pages/Dashboard/Dashboard'
import Products from '../pages/Products/Products'
import Orders from '../pages/Orders/Orders'
import Login from '../pages/Login/Login'

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  
  if (loading) {
    return <div>در حال بارگذاری...</div>
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />
}

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  
  if (loading) {
    return <div>در حال بارگذاری...</div>
  }
  
  return !isAuthenticated ? children : <Navigate to="/" />
}

const AppRoutes = () => {
  const { theme } = useAuth()
  
  const muiTheme = createTheme(theme === 'dark' ? darkTheme : lightTheme)

  return (
    <ThemeProvider theme={muiTheme}>
      <Routes>
        <Route path="/login" element={
          <PublicRoute>
            <AuthLayout>
              <Login />
            </AuthLayout>
          </PublicRoute>
        } />
        
        <Route path="/" element={
          <PrivateRoute>
            <AdminLayout>
              <Dashboard />
            </AdminLayout>
          </PrivateRoute>
        } />
        
        <Route path="/products" element={
          <PrivateRoute>
            <AdminLayout>
              <Products />
            </AdminLayout>
          </PrivateRoute>
        } />
        
        <Route path="/orders" element={
          <PrivateRoute>
            <AdminLayout>
              <Orders />
            </AdminLayout>
          </PrivateRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </ThemeProvider>
  )
}

const Root = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default Root