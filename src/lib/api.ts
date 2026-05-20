import axios from 'axios'
import { loadSession } from './storage'

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
})

api.interceptors.request.use((config) => {
    const session = loadSession()
    if (session?.token) {
        config.headers = config.headers ?? {}
        config.headers.Authorization = `Bearer ${session.token}`
    }
    return config
})

export function getErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error || error.response?.data?.message
        if (typeof message === 'string') return message
        return error.message
    }

    if (error instanceof Error) return error.message

    if (error && typeof error === 'object' && 'message' in error) {
        const msg = (error as Record<string, unknown>).message
        if (typeof msg === 'string') return msg
    }

    return 'Something went wrong'
}
