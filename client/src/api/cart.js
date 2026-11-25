import api from './axios'

export const getCart = () => api.get('/cart')

export const addToCart = (productId, quantity) =>
  api.post('/cart/add', { productId, quantity })

export const updateCartItem = (productId, quantity) =>
  api.put('/cart/update', { productId, quantity })

export const removeFromCart = (productId) =>
  api.delete(`/cart/remove/${productId}`)

export const clearCart = () => api.delete('/cart/clear')
