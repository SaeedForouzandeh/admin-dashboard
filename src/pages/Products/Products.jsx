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
  Chip,
  Alert,
  Snackbar,
  Card,
  CardMedia,
  IconButton,
  CircularProgress,
} from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  CloudUpload as CloudUploadIcon,
} from '@mui/icons-material'
import DataTable from '../../components/Table'
import productService from '../../services/product.service'
import { useAuth } from '../../context/AuthContext'

const Products = () => {
  const { isAuthenticated } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [selectedProducts, setSelectedProducts] = useState([])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [totalRows, setTotalRows] = useState(0)
  const [sortBy, setSortBy] = useState('id')
  const [sortDirection, setSortDirection] = useState('asc')
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [searchQuery, setSearchQuery] = useState('')
  const [imagePreview, setImagePreview] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [formLoading, setFormLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    image: null,
  })

  useEffect(() => {
    if (isAuthenticated) {
      fetchProducts()
    }
  }, [page, rowsPerPage, sortBy, sortDirection, searchQuery, isAuthenticated])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await productService.getProducts()
      const allProducts = response.products || []
      
      // Apply search filter
      let filteredProducts = allProducts
      if (searchQuery) {
        filteredProducts = allProducts.filter(product =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      }
      
      // Apply sorting
      const sortedProducts = [...filteredProducts].sort((a, b) => {
        const aValue = a[sortBy]
        const bValue = b[sortBy]
        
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
      const paginatedProducts = sortedProducts.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      )
      
      setProducts(paginatedProducts)
      setTotalRows(filteredProducts.length)
    } catch (error) {
      console.error('Error fetching products:', error)
      showSnackbar('خطا در بارگذاری محصولات', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        name: product.name || '',
        price: product.price || '',
        image: product.image || null,
      })
      setImagePreview(product.image || null)
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        price: '',
        image: null,
      })
      setImagePreview(null)
      setSelectedFile(null)
    }
    setOpenDialog(true)
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingProduct(null)
    setFormData({
      name: '',
      price: '',
      image: null,
    })
    setImagePreview(null)
    setSelectedFile(null)
    setFormLoading(false)
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      
      // Check file size (e.g., 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showSnackbar('حجم فایل نباید بیشتر از 5 مگابایت باشد', 'warning')
        return
      }
      
      // Check file type
      if (!file.type.startsWith('image/')) {
        showSnackbar('فایل انتخابی باید تصویر باشد', 'warning')
        return
      }
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
      
      setFormData(prev => ({
        ...prev,
        image: file
      }))
    }
  }

  const handleSubmit = async () => {
    try {
      setFormLoading(true)
      
      if (!formData.name.trim()) {
        showSnackbar('نام محصول الزامی است', 'warning')
        return
      }

      if (!formData.price || parseFloat(formData.price) <= 0) {
        showSnackbar('قیمت معتبر وارد کنید', 'warning')
        return
      }

      if (editingProduct) {
        // Edit product
        const updateData = {
          name: formData.name.trim(),
          price: parseFloat(formData.price)
        }
        
        // If new file selected, add it
        if (selectedFile) {
          updateData.image = selectedFile
        }
        
        await productService.updateProduct(editingProduct.id, updateData)
        showSnackbar('محصول با موفقیت ویرایش شد', 'success')
      } else {
        // Create new product
        if (!formData.image) {
          showSnackbar('لطفاً تصویر محصول را انتخاب کنید', 'warning')
          return
        }
        
        await productService.createProduct({
          name: formData.name.trim(),
          price: parseFloat(formData.price),
          image: formData.image
        })
        showSnackbar('محصول با موفقیت ایجاد شد', 'success')
      }
      
      handleCloseDialog()
      fetchProducts()
    } catch (error) {
      console.error('Error saving product:', error)
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          'خطا در ذخیره محصول'
      showSnackbar(errorMessage, 'error')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (product) => {
    if (window.confirm(`آیا از حذف محصول "${product.name}" مطمئنید؟`)) {
      try {
        await productService.deleteProduct(product.id)
        showSnackbar('محصول با موفقیت حذف شد', 'success')
        fetchProducts()
      } catch (error) {
        console.error('Error deleting product:', error)
        showSnackbar('خطا در حذف محصول', 'error')
      }
    }
  }

  const handleBulkDelete = async () => {
    if (selectedProducts.length === 0) {
      showSnackbar('لطفاً محصولاتی را انتخاب کنید', 'warning')
      return
    }

    if (window.confirm(`آیا از حذف ${selectedProducts.length} محصول انتخاب شده مطمئنید؟`)) {
      try {
        for (const id of selectedProducts) {
          await productService.deleteProduct(id)
        }
        
        showSnackbar(`${selectedProducts.length} محصول با موفقیت حذف شدند`, 'success')
        setSelectedProducts([])
        fetchProducts()
      } catch (error) {
        console.error('Error deleting products:', error)
        showSnackbar('خطا در حذف محصولات', 'error')
      }
    }
  }

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }))
  }

  const formatCurrency = (amount) => {
    return `${amount?.toLocaleString('fa-IR') || 0} تومان`
  }

  const columns = [
    {
      field: 'id',
      headerName: 'ID',
      width: 80,
      sortable: true,
    },
    {
      field: 'image',
      headerName: 'تصویر',
      width: 100,
      render: (value) => (
        value ? (
          <Box
            component="img"
            src={value}
            alt="محصول"
            sx={{
              width: 60,
              height: 60,
              objectFit: 'cover',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
            }}
          />
        ) : (
          <Box
            sx={{
              width: 60,
              height: 60,
              bgcolor: 'action.hover',
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed',
              borderColor: 'divider',
            }}
          >
            <ImageIcon color="disabled" />
          </Box>
        )
      ),
    },
    {
      field: 'name',
      headerName: 'نام محصول',
      sortable: true,
      flex: 1,
    },
    {
      field: 'price',
      headerName: 'قیمت',
      sortable: true,
      align: 'right',
      width: 150,
      render: (value) => (
        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
          {formatCurrency(value)}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'عملیات',
      width: 120,
      align: 'center',
      render: (_, row) => (
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <IconButton
            size="small"
            onClick={() => handleOpenDialog(row)}
            sx={{ color: 'primary.main' }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => handleDelete(row)}
            sx={{ color: 'error.main' }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ]

  if (!isAuthenticated) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh' 
      }}>
        <Alert severity="warning">
          برای مشاهده محصولات باید وارد سیستم شوید
        </Alert>
      </Box>
    )
  }

  return (
    <Box>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3 
      }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
            مدیریت محصولات
          </Typography>
          <Typography variant="body2" color="text.secondary">
            تعداد محصولات: {totalRows}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            placeholder="جستجو محصول..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: 200 }}
            InputProps={{
              startAdornment: (
                <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                  🔍
                </Typography>
              ),
            }}
          />
          
          {selectedProducts.length > 0 && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleBulkDelete}
              size="small"
            >
              حذف ({selectedProducts.length})
            </Button>
          )}
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            محصول جدید
          </Button>
        </Box>
      </Box>
      
      <DataTable
        columns={columns}
        data={products}
        selected={selectedProducts}
        onSelect={setSelectedProducts}
        onSelectAll={(selected) => setSelectedProducts(selected)}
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
            setSortDirection('asc')
          }
        }}
        loading={loading}
        showCheckbox={true}
      />
      
      {/* Dialog for create/edit product */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider', pb: 2 }}>
          {editingProduct ? 'ویرایش محصول' : 'ایجاد محصول جدید'}
        </DialogTitle>
        
        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="نام محصول"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                required
                margin="normal"
                disabled={formLoading}
                error={!formData.name.trim()}
                helperText={!formData.name.trim() ? 'نام محصول الزامی است' : ''}
              />
              
              <TextField
                fullWidth
                label="قیمت (تومان)"
                name="price"
                value={formData.price}
                onChange={handleFormChange}
                required
                margin="normal"
                type="number"
                disabled={formLoading}
                inputProps={{ 
                  min: 0,
                  step: "1000"
                }}
                error={!formData.price || parseFloat(formData.price) <= 0}
                helperText={!formData.price || parseFloat(formData.price) <= 0 ? 'قیمت باید بیشتر از صفر باشد' : ''}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  تصویر محصول {!editingProduct && <Chip label="الزامی" size="small" color="primary" />}
                </Typography>
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                  id="product-image-upload"
                  disabled={formLoading}
                />
                
                <label htmlFor="product-image-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<CloudUploadIcon />}
                    fullWidth
                    sx={{ mb: 2 }}
                    disabled={formLoading}
                  >
                    انتخاب فایل تصویر
                  </Button>
                </label>
                
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  فرمت‌های مجاز: JPG, PNG, GIF • حداکثر حجم: 5MB
                </Typography>
                
                {imagePreview && (
                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Card sx={{ maxWidth: 200, mx: 'auto' }}>
                      <CardMedia
                        component="img"
                        height="160"
                        image={imagePreview}
                        alt="پیش‌نمایش محصول"
                        sx={{ objectFit: 'contain', bgcolor: 'action.hover' }}
                      />
                    </Card>
                    {selectedFile && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        {selectedFile.name} • {(selectedFile.size / 1024).toFixed(1)} KB
                      </Typography>
                    )}
                  </Box>
                )}
                
                {editingProduct?.image && !imagePreview && (
                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Typography variant="caption" color="text.secondary" gutterBottom>
                      تصویر فعلی محصول:
                    </Typography>
                    <Card sx={{ maxWidth: 200, mx: 'auto' }}>
                      <CardMedia
                        component="img"
                        height="160"
                        image={editingProduct.image}
                        alt="تصویر فعلی محصول"
                        sx={{ objectFit: 'contain', bgcolor: 'action.hover' }}
                      />
                    </Card>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, pb: 3, borderTop: 1, borderColor: 'divider', pt: 2 }}>
          <Button 
            onClick={handleCloseDialog} 
            color="inherit"
            disabled={formLoading}
          >
            انصراف
          </Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={formLoading || 
                     !formData.name.trim() || 
                     !formData.price || 
                     parseFloat(formData.price) <= 0 ||
                     (!editingProduct && !formData.image)}
            startIcon={formLoading && <CircularProgress size={20} color="inherit" />}
          >
            {formLoading ? 'در حال ذخیره...' : editingProduct ? 'ویرایش محصول' : 'ایجاد محصول'}
          </Button>
        </DialogActions>
      </Dialog>
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default Products