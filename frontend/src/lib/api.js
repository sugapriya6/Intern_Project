import axios from 'axios'

const API_BASE = `${location.protocol}//${location.hostname}:4000/api`
const api = axios.create({ baseURL: API_BASE })

const token = localStorage.getItem('token')
if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`

export function setAuthToken(t) {
  if (t) api.defaults.headers.common['Authorization'] = `Bearer ${t}`
  else delete api.defaults.headers.common['Authorization']
}

export default api
