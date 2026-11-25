import api from './axios'

export const createOrder = (orderData) => api.post('/orders', orderData)

export const getMyOrders = () => api.get('/orders')

export const getOrder = (id) => api.get(`/orders/${id}`)

export const payOrder = (id, paymentResult) =>
  api.put(`/orders/${id}/pay`, paymentResult)

export const updateOrderStatus = (id, status) =>
  api.put(`/orders/${id}/status`, { status })

export const getAllOrders = () => api.get('/orders/admin/all')
