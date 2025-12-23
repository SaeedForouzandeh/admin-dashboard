import api from './api'

const productService = {
  // دریافت لیست محصولات
  getProducts: async () => {
    try {
      const response = await api.get('/products/')
      return response.data
    } catch (error) {
      console.error('Error fetching products:', error)
      throw error
    }
  },

  // دریافت یک محصول با ID
  getProductById: async (productId) => {
    try {
      const response = await api.get(`/products/${productId}`)
      return response.data
    } catch (error) {
      console.error(`Error fetching product ${productId}:`, error)
      throw error
    }
  },

  // ایجاد محصول جدید
  createProduct: async (productData) => {
    try {
      // ایجاد FormData برای ارسال عکس
      const formData = new FormData()
      formData.append('name', productData.name)
      formData.append('price', productData.price)
      
      if (productData.image && productData.image instanceof File) {
        formData.append('image', productData.image)
      }

      const response = await api.post('/products/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      
      return response.data
    } catch (error) {
      console.error('Error creating product:', error)
      throw error
    }
  },

  // ویرایش محصول
  updateProduct: async (productId, productData) => {
    try {
      const formData = new FormData()
      formData.append('name', productData.name)
      formData.append('price', productData.price)
      
      if (productData.image !== undefined && productData.image !== null) {
        if (productData.image instanceof File) {
          formData.append('image', productData.image)
        }
        // اگر image برابر با null باشد، API می‌تواند آن را حذف کند
        // اگر string باشد (آدرس تصویر فعلی)، ممکن است نیاز به مدیریت خاصی داشته باشیم
      }

      const response = await api.put(`/products/update/${productId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      
      return response.data
    } catch (error) {
      console.error(`Error updating product ${productId}:`, error)
      throw error
    }
  },

  // حذف محصول
  deleteProduct: async (productId) => {
    try {
      const response = await api.delete(`/products/delete/${productId}`)
      return response.data
    } catch (error) {
      console.error(`Error deleting product ${productId}:`, error)
      throw error
    }
  },
}

export default productService