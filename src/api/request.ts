import axios from 'axios'

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 10000,
})

instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export const request = {
  get<T>(url: string, params?: Record<string, unknown>) {
    return instance.get<T>(url, { params }).then((res) => res.data)
  },
  post<T>(url: string, data?: unknown) {
    return instance.post<T>(url, data).then((res) => res.data)
  },
  put<T>(url: string, data?: unknown) {
    return instance.put<T>(url, data).then((res) => res.data)
  },
  delete<T>(url: string) {
    return instance.delete<T>(url).then((res) => res.data)
  },
}
