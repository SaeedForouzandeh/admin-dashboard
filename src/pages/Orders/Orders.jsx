import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Chip,
  Alert,
  Snackbar,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Divider,
  Badge,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  ShoppingCart as CartIcon,
  LocalShipping as ShippingIcon,
  CheckCircle as DeliveredIcon,
  Cancel as CancelledIcon,
  AccessTime as PendingIcon,
  Build as ProcessingIcon,
  Print as PrintIcon,
  Email as EmailIcon,
} from '@mui/icons-material'
import DataTable from '../../components/Table'
import orderService from '../../services/order.service'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [openDialog, setOpenDialog] = useState(false)
  const [viewingOrder, setViewingOrder] = useState(null)
  const [selectedOrders, setSelectedOrders] = useState([])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [totalRows, setTotalRows] = useState(0)
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortDirection, setSortDirection] = useState('desc')
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const statusOptions = [
    { value: 'all', label: 'همه وضعیت‌ها' },
    { value: 'pending', label: 'در انتظار', icon: <PendingIcon />, color: 'warning' },
    { value: 'processing', label: 'در حال پردازش', icon: <ProcessingIcon />, color: 'info' },
    { value: 'shipped', label: 'ارسال شده', icon: <ShippingIcon />, color: 'primary' },
    { value: 'delivered', label: 'تحویل شده', icon: <DeliveredIcon />, color: 'success' },
    { value: 'cancelled', label: 'لغو شده', icon: <CancelledIcon />, color: 'error' },
  ]

  const paymentMethods = [
    { value: 'cash', label: 'پرداخت نقدی' },
    { value: 'online', label: 'پرداخت آنلاین' },
    { value: 'card', label: 'کارت به کارت' },
  ]

  useEffect(() => {
    fetchOrders()
  }, [page, rowsPerPage, sortBy, sortDirection, filterStatus, searchQuery])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await orderService.getOrders()
      let allOrders = response.data
      
      // Apply status filter
      if (filterStatus !== 'all') {
        allOrders = allOrders.filter(order => order.status === filterStatus)
      }
      
      // Apply search filter
      if (searchQuery) {
        allOrders = allOrders.filter(order =>
          order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.customerPhone.includes(searchQuery)
        )
      }
      
      // Apply sorting
      const sortedOrders = [...allOrders].sort((a, b) => {
        const aValue = a[sortBy]
        const bValue = b[sortBy]
        
        if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
          return sortDirection === 'asc' 
            ? new Date(aValue) - new Date(bValue)
            : new Date(bValue) - new Date(aValue)
        }
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === 'asc' 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue)
        }
        
        return sortDirection === 'asc' 
          ? (aValue || 0) - (bValue || 0)
          : (bValue || 0) - (aValue || 0)
      })
      
      // Apply pagination
      const paginatedOrders = sortedOrders.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      )
      
      setOrders(paginatedOrders)
      setTotalRows(allOrders.length)
    } catch (error) {
      console.error('Error fetching orders:', error)
      showSnackbar('خطا در بارگذاری سفارشات', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleViewOrder = (order) => {
    setViewingOrder(order)
  }

  const handleCloseDialog = () => {
    setViewingOrder(null)
  }

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus)
      showSnackbar('وضعیت سفارش با موفقیت به‌روزرسانی شد', 'success')
      fetchOrders()
      if (viewingOrder) {
        setViewingOrder({ ...viewingOrder, status: newStatus })
      }
    } catch (error) {
      console.error('Error updating order status:', error)
      showSnackbar('خطا در به‌روزرسانی وضعیت سفارش', 'error')
    }
  }

  const handleDelete = async (order) => {
    if (window.confirm(`آیا از حذف سفارش "${order.orderNumber}" مطمئنید؟`)) {
      try {
        await orderService.deleteOrder(order.id)
        showSnackbar('سفارش با موفقیت حذف شد', 'success')
        fetchOrders()
      } catch (error) {
        console.error('Error deleting order:', error)
        showSnackbar('خطا در حذف سفارش', 'error')
      }
    }
  }

  const handleBulkDelete = async () => {
    if (selectedOrders.length === 0) {
      showSnackbar('لطفاً سفارشاتی را انتخاب کنید', 'warning')
      return
    }

    if (window.confirm(`آیا از حذف ${selectedOrders.length} سفارش انتخاب شده مطمئنید؟`)) {
      try {
        for (const id of selectedOrders) {
          await orderService.deleteOrder(id)
        }
        
        showSnackbar(`${selectedOrders.length} سفارش با موفقیت حذف شدند`, 'success')
        setSelectedOrders([])
        fetchOrders()
      } catch (error) {
        console.error('Error deleting orders:', error)
        showSnackbar('خطا در حذف سفارشات', 'error')
      }
    }
  }

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }))
  }

  const getStatusInfo = (status) => {
    return statusOptions.find(opt => opt.value === status) || statusOptions[0]
  }

  const formatCurrency = (amount) => {
    return `${amount.toLocaleString()} تومان`
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const columns = [
    {
      field: 'orderNumber',
      headerName: 'شماره سفارش',
      sortable: true,
    },
    {
      field: 'customerName',
      headerName: 'مشتری',
      render: (value, row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>
            {value.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
              {value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.customerEmail}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'تاریخ سفارش',
      type: 'date',
      sortable: true,
      render: (value) => formatDate(value),
    },
    {
      field: 'totalAmount',
      headerName: 'مبلغ',
      type: 'currency',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      field: 'status',
      headerName: 'وضعیت',
      sortable: true,
      render: (value) => {
        const statusInfo = getStatusInfo(value)
        return (
          <Chip
            icon={statusInfo.icon}
            label={statusInfo.label}
            color={statusInfo.color}
            size="small"
            sx={{ minWidth: 120 }}
          />
        )
      },
    },
    {
      field: 'paymentMethod',
      headerName: 'روش پرداخت',
      render: (value) => paymentMethods.find(method => method.value === value)?.label || value,
    },
  ]

  const statusCounts = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1
    return acc
  }, {})

  return (
    <Box>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3 
      }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          مدیریت سفارشات
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            placeholder="جستجو سفارش..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: 200 }}
          />
          
          <TextField
            select
            size="small"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            sx={{ width: 150 }}
          >
            {statusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {option.icon}
                  {option.label}
                </Box>
              </MenuItem>
            ))}
          </TextField>
          
          {selectedOrders.length > 0 && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleBulkDelete}
            >
              حذف انتخاب شده‌ها ({selectedOrders.length})
            </Button>
          )}
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => showSnackbar('این قابلیت به زودی اضافه خواهد شد', 'info')}
          >
            سفارش جدید
          </Button>
        </Box>
      </Box>
      
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          {statusOptions.slice(1).map((status) => (
            <Grid item xs={6} sm={4} md={2.4} key={status.value}>
              <Card sx={{ 
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': { transform: 'translateY(-2px)', transition: 'transform 0.2s' }
              }}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
                        {statusCounts[status.value] || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {status.label}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 1, 
                      borderRadius: 2, 
                      bgcolor: `${status.color}.light`,
                      color: `${status.color}.main`
                    }}>
                      {React.cloneElement(status.icon, { fontSize: 'small' })}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
      
      <DataTable
        columns={columns}
        data={orders}
        selected={selectedOrders}
        onSelect={setSelectedOrders}
        onSelectAll={(selected) => setSelectedOrders(selected)}
        onEdit={(order) => handleViewOrder(order)}
        onDelete={handleDelete}
        onView={handleViewOrder}
        page={page}
        rowsPerPage={rowsPerPage}
        totalRows={totalRows}
        onPageChange={setPage}
        onRowsPerPageChange={(newRowsPerPage) => {
          setRowsPerPage(newRowsPerPage)
          setPage(0)
        }}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSort={(field) => {
          if (sortBy === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
          } else {
            setSortBy(field)
            setSortDirection(field === 'createdAt' ? 'desc' : 'asc')
          }
        }}
        loading={loading}
      />
      
      <Dialog 
        open={Boolean(viewingOrder)} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        {viewingOrder && (
          <>
            <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider', pb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" component="div">
                  سفارش #{viewingOrder.orderNumber}
                </Typography>
                <Chip
                  icon={getStatusInfo(viewingOrder.status).icon}
                  label={getStatusInfo(viewingOrder.status).label}
                  color={getStatusInfo(viewingOrder.status).color}
                />
              </Box>
            </DialogTitle>
            
            <DialogContent sx={{ pt: 3 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                        اطلاعات مشتری
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Avatar sx={{ width: 56, height: 56 }}>
                          {viewingOrder.customerName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                            {viewingOrder.customerName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {viewingOrder.customerEmail}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {viewingOrder.customerPhone}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Typography variant="subtitle2" gutterBottom sx={{ mt: 2, fontWeight: 'bold' }}>
                        آدرس ارسال:
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {viewingOrder.shippingAddress}
                      </Typography>
                      
                      {viewingOrder.notes && (
                        <>
                          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2, fontWeight: 'bold' }}>
                            یادداشت:
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {viewingOrder.notes}
                          </Typography>
                        </>
                      )}
                    </CardContent>
                  </Card>
                  
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                        جزئیات پرداخت و ارسال
                      </Typography>
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            روش پرداخت:
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                            {paymentMethods.find(m => m.value === viewingOrder.paymentMethod)?.label}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            تاریخ سفارش:
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                            {formatDate(viewingOrder.createdAt)}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            آخرین به‌روزرسانی:
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                            {formatDate(viewingOrder.updatedAt)}
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        محصولات سفارش
                        <Typography variant="body1" color="primary.main" sx={{ fontWeight: 'bold' }}>
                          {formatCurrency(viewingOrder.totalAmount)}
                        </Typography>
                      </Typography>
                      
                      {viewingOrder.products.map((product, index) => (
                        <Box key={product.id}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                {product.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {product.quantity} عدد × {formatCurrency(product.price)}
                              </Typography>
                            </Box>
                            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                              {formatCurrency(product.quantity * product.price)}
                            </Typography>
                          </Box>
                          {index < viewingOrder.products.length - 1 && <Divider />}
                        </Box>
                      ))}
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                          جمع کل:
                        </Typography>
                        <Typography variant="h6" color="primary.main" sx={{ fontWeight: 'bold' }}>
                          {formatCurrency(viewingOrder.totalAmount)}
                        </Typography>
                      </Box>
                    </CardContent>
                    
                    <CardActions sx={{ p: 2, pt: 0 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        تغییر وضعیت سفارش:
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {statusOptions.slice(1).map((status) => (
                          <Chip
                            key={status.value}
                            label={status.label}
                            onClick={() => handleUpdateStatus(viewingOrder.id, status.value)}
                            color={status.value === viewingOrder.status ? status.color : 'default'}
                            variant={status.value === viewingOrder.status ? 'filled' : 'outlined'}
                            size="small"
                            sx={{ cursor: 'pointer' }}
                          />
                        ))}
                      </Box>
                    </CardActions>
                  </Card>
                </Grid>
              </Grid>
            </DialogContent>
            
            <DialogActions sx={{ px: 3, pb: 3, borderTop: 1, borderColor: 'divider', pt: 2 }}>
              <Box sx={{ flex: 1, display: 'flex', gap: 1 }}>
                <Tooltip title="چاپ فاکتور">
                  <IconButton>
                    <PrintIcon />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="ارسال ایمیل تایید">
                  <IconButton>
                    <EmailIcon />
                  </IconButton>
                </Tooltip>
              </Box>
              
              <Button onClick={handleCloseDialog} color="inherit">
                بستن
              </Button>
              <Button 
                onClick={() => handleDelete(viewingOrder)} 
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
              >
                حذف سفارش
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default Orders