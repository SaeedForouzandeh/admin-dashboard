import React, { useState, useEffect } from 'react'
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  IconButton,
} from '@mui/material'
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  ShoppingCart as CartIcon,
  Inventory as ProductIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material'
import { useAuth } from '../../context/AuthContext'
import productService from '../../services/product.service'
import orderService from '../../services/order.service'

const Dashboard = () => {
  const { user } = useAuth() // دریافت اطلاعات کاربر
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
    newCustomers: 0,
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch products
      const productsResponse = await productService.getProducts()
      const products = productsResponse.data?.products || productsResponse.products || []
      
      // Fetch orders
      const ordersResponse = await orderService.getOrders()
      const orders = ordersResponse.data || []
      
      // Calculate stats
      const totalOrders = orders.length
      const totalProducts = products.length
      const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0)
      
      // محاسبه مشتریان منحصر به فرد
      const uniqueCustomers = [...new Set(orders.map(order => order.customerEmail).filter(Boolean))]
      const newCustomers = uniqueCustomers.length
      
      // Get recent orders
      const sortedOrders = [...orders]
        .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
        .slice(0, 5)
      
      // Get top products
      const productSales = {}
      orders.forEach(order => {
        if (order.products) {
          order.products.forEach(product => {
            const productId = product.id || product.product_id
            if (!productSales[productId]) {
              const productInfo = products.find(p => p.id === productId)
              if (productInfo) {
                productSales[productId] = {
                  ...productInfo,
                  quantity: 0,
                  totalSales: 0,
                }
              }
            }
            if (productSales[productId]) {
              productSales[productId].quantity += product.quantity || 0
              productSales[productId].totalSales += (product.quantity || 0) * (product.price || 0)
            }
          })
        }
      })
      
      const topProductsList = Object.values(productSales)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5)
      
      setStats({
        totalOrders,
        totalProducts,
        totalRevenue,
        newCustomers,
      })
      
      setRecentOrders(sortedOrders)
      setTopProducts(topProductsList)
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, icon, change, color }) => {
    const ChangeIcon = change >= 0 ? TrendingUpIcon : TrendingDownIcon
    
    return (
      <Card sx={{ 
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${color} 0%, ${color}80 100%)`,
        }
      }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {title}
              </Typography>
              <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                {value.toLocaleString()}
              </Typography>
              {change !== undefined && (
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  <ChangeIcon 
                    fontSize="small" 
                    sx={{ 
                      color: change >= 0 ? 'success.main' : 'error.main',
                      mr: 0.5 
                    }} 
                  />
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: change >= 0 ? 'success.main' : 'error.main',
                      fontWeight: 'medium'
                    }}
                  >
                    {Math.abs(change)}% نسبت به ماه گذشته
                  </Typography>
                </Box>
              )}
            </Box>
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: `${color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {React.cloneElement(icon, { 
                sx: { 
                  fontSize: 32, 
                  color 
                } 
              })}
            </Box>
          </Box>
        </CardContent>
      </Card>
    )
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      processing: 'info',
      shipped: 'primary',
      delivered: 'success',
      cancelled: 'error',
    }
    return colors[status] || 'default'
  }

  const formatCurrency = (amount) => {
    return `${amount?.toLocaleString() || 0} تومان`
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('fa-IR')
  }

  if (loading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          سلام، {user?.username || user?.name || 'کاربر'}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          اینجا می‌توانید وضعیت فروشگاه خود را مشاهده و مدیریت کنید.
        </Typography>
      </Box>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="کل سفارشات"
            value={stats.totalOrders}
            icon={<CartIcon />}
            change={12.5}
            color="#8b5cf6"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="محصولات"
            value={stats.totalProducts}
            icon={<ProductIcon />}
            change={8.2}
            color="#10b981"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="درآمد کل"
            value={stats.totalRevenue}
            icon={<MoneyIcon />}
            change={24.1}
            color="#3b82f6"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="مشتریان جدید"
            value={stats.newCustomers}
            icon={<PeopleIcon />}
            change={5.7}
            color="#f59e0b"
          />
        </Grid>
      </Grid>
      
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                سفارشات اخیر
              </Typography>
              <IconButton size="small">
                <MoreVertIcon />
              </IconButton>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>شماره سفارش</TableCell>
                    <TableCell>مشتری</TableCell>
                    <TableCell>تاریخ</TableCell>
                    <TableCell>مبلغ</TableCell>
                    <TableCell>وضعیت</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentOrders.length > 0 ? (
                    recentOrders.map((order, index) => (
                      <TableRow key={order.id || index} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                            {order.orderNumber || `ORD-${order.id || index}`}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>
                              {(order.customerName || 'م').charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                                {order.customerName || 'مشتری ناشناس'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {order.customerEmail || '-'}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {formatDate(order.createdAt || order.created_at)}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                            {formatCurrency(order.totalAmount || 0)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={
                              order.status === 'pending' ? 'در انتظار' : 
                              order.status === 'processing' ? 'در حال پردازش' : 
                              order.status === 'shipped' ? 'ارسال شده' : 
                              order.status === 'delivered' ? 'تحویل شده' : 
                              order.status === 'cancelled' ? 'لغو شده' :
                              'نامشخص'
                            }
                            color={getStatusColor(order.status)}
                            size="small"
                            sx={{ minWidth: 100 }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          هیچ سفارشی یافت نشد
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
        
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
              پرفروش‌ترین محصولات
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {topProducts.length > 0 ? (
                topProducts.map((product, index) => (
                  <Box
                    key={product.id || index}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 2,
                      borderRadius: 2,
                      bgcolor: 'action.hover',
                      '&:hover': {
                        bgcolor: 'action.selected',
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative' }}>
                      <Avatar
                        src={product.image}
                        sx={{ width: 56, height: 56 }}
                        variant="rounded"
                      >
                        {product.image ? null : product.name?.charAt(0) || 'پ'}
                      </Avatar>
                      <Chip
                        label={`#${index + 1}`}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: -8,
                          right: -8,
                          bgcolor: index === 0 ? '#fbbf24' : 
                                  index === 1 ? '#d1d5db' : 
                                  index === 2 ? '#f59e0b' : 'grey.300',
                          color: 'white',
                          fontSize: '0.7rem',
                          height: 20,
                          minWidth: 24,
                        }}
                      />
                    </Box>
                    
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {product.name || 'محصول بدون نام'}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          {product.quantity || 0} فروش
                        </Typography>
                        <Typography variant="caption" color="primary.main" sx={{ fontWeight: 'medium' }}>
                          {formatCurrency(product.totalSales || 0)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
                  محصولی یافت نشد
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}

export default Dashboard