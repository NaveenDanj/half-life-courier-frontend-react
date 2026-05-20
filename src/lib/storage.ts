import type { AuthSession } from '../types'

const AUTH_STORAGE_KEY = 'bcoinc-auth-session'

export function loadSession(): AuthSession | null {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null

    try {
        return JSON.parse(raw) as AuthSession
    } catch {
        return null
    }
}

export function saveSession(session: AuthSession) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

export function clearSession() {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
}
