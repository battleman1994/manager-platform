import axios, { type AxiosResponse } from 'axios'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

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
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    const body = response.data
    if (body.code !== 200) {
      return Promise.reject(new Error(body.message || 'Request failed'))
    }
    return response
  },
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
    return instance.get<ApiResponse<T>>(url, { params }).then((res) => res.data.data)
  },
  post<T>(url: string, data?: unknown) {
    return instance.post<ApiResponse<T>>(url, data).then((res) => res.data.data)
  },
  put<T>(url: string, data?: unknown) {
    return instance.put<ApiResponse<T>>(url, data).then((res) => res.data.data)
  },
  delete<T>(url: string) {
    return instance.delete<ApiResponse<T>>(url).then((res) => res.data.data)
  },
}
