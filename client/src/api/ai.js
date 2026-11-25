import api from './axios'

export const askAI = (query, maxResults = 4) =>
  api.post('/ai/assist', { query, maxResults })

export const getProductInsights = (productId) =>
  api.get(`/ai/insights/${productId}`)
