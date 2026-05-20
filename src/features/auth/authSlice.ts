import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { AuthSession, User } from '../../types'
import { api, getErrorMessage } from '../../lib/api'
import { clearSession, loadSession, saveSession } from '../../lib/storage'

interface AuthState {
    session: AuthSession | null
    status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated'
    error: string | null
}

interface LoginValues {
    email: string
    password: string
}

interface RegisterValues extends LoginValues {
    name: string
    address: string
}

const initialSession = loadSession()

const initialState: AuthState = {
    session: initialSession,
    status: initialSession ? 'authenticated' : 'unauthenticated',
    error: null,
}

async function fetchProfile(token: string) {
    const response = await api.get<{ user: User }>('/auth/me', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })

    return response.data.user
}

export const hydrateSession = createAsyncThunk('auth/hydrateSession', async () => {
    try {
        const session = loadSession()
        if (!session?.token) return null

        if (session.user) return session

        const user = await fetchProfile(session.token)
        const hydrated = { token: session.token, user }
        saveSession(hydrated)
        return hydrated
    } catch (error: any) {
        const message = error?.response?.data?.error || error?.message || 'Session restore failed'
        throw new Error(message)
    }
})

export const login = createAsyncThunk('auth/login', async (values: LoginValues) => {
    try {
        const response = await api.post<{ token: string }>('/auth/login', values)
        const token = response.data.token
        const user = await fetchProfile(token)
        const session = { token, user }
        saveSession(session)
        return session
    } catch (error: any) {
        const message = error?.response?.data?.error || error?.message || 'Login failed'
        throw new Error(message)
    }
})

export const register = createAsyncThunk('auth/register', async (values: RegisterValues) => {
    try {
        await api.post('/auth/register', values)
        const response = await api.post<{ token: string }>('/auth/login', {
            email: values.email,
            password: values.password,
        })
        const token = response.data.token
        const user = await fetchProfile(token)
        const session = { token, user }
        saveSession(session)
        return session
    } catch (error: any) {
        const message = error?.response?.data?.error || error?.message || 'Registration failed'
        throw new Error(message)
    }
})

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout(state) {
            state.session = null
            state.status = 'unauthenticated'
            state.error = null
            clearSession()
        },
        clearAuthError(state) {
            state.error = null
        },
    },
    extraReducers(builder) {
        const pending = (state: AuthState) => {
            state.status = 'loading'
            state.error = null
        }

        const fulfilled = (state: AuthState, action: PayloadAction<AuthSession | null>) => {
            if (action.payload) {
                state.session = action.payload
                state.status = 'authenticated'
            } else {
                state.session = null
                state.status = 'unauthenticated'
            }
        }

        builder
            .addCase(hydrateSession.pending, pending)
            .addCase(hydrateSession.fulfilled, fulfilled)
            .addCase(hydrateSession.rejected, (state) => {
                state.session = null
                state.status = 'unauthenticated'
            })
            .addCase(login.pending, pending)
            .addCase(login.fulfilled, fulfilled)
            .addCase(login.rejected, (state, action) => {
                state.status = 'unauthenticated'
                state.error = getErrorMessage(action.error)
            })
            .addCase(register.pending, pending)
            .addCase(register.fulfilled, fulfilled)
            .addCase(register.rejected, (state, action) => {
                state.status = 'unauthenticated'
                state.error = getErrorMessage(action.error)
            })
    },
})

export const { logout, clearAuthError } = authSlice.actions

export default authSlice.reducer
