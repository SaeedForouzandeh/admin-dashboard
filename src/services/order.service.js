import api from './api'

const orderService = {
  // ایجاد سفارش جدید
  createOrder: async (orderData) => {
    try {
      // ساختار سفارش بر اساس API
      const orderPayload = {
        user_id: orderData.user_id,
        items: orderData.items.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity
        }))
      }

      const response = await api.post('/orders/create/', orderPayload)
      return response.data
    } catch (error) {
      console.error('Error creating order:', error)
      throw error
    }
  },

  // دریافت سفارش با ID
  getOrderById: async (orderId) => {
    try {
      const response = await api.get(`/orders/${orderId}`)
      return response.data
    } catch (error) {
      console.error(`Error fetching order ${orderId}:`, error)
      throw error
    }
  },

  // حذف سفارش
  deleteOrder: async (orderId) => {
    try {
      const response = await api.delete(`/orders/delete/${orderId}`)
      return response.data
    } catch (error) {
      console.error(`Error deleting order ${orderId}:`, error)
      throw error
    }
  },

  
  getOrders: async () => {
    try {
      
      // const response = await api.get('/orders/')
      // return response.data
      

      return { 
        orders: [],
        total: 0
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      throw error
    }
  },
}

export default orderService