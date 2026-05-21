import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { api, getErrorMessage } from '../../lib/api'
import type { User } from '../../types'

interface UpdateRolePayload {
    id: string
    isAdmin: boolean
}

interface UsersState {
    items: User[]
    listStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    updateStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

const initialState: UsersState = {
    items: [],
    listStatus: 'idle',
    updateStatus: 'idle',
    error: null,
}

export const getAllUsers = createAsyncThunk('users/getAllUsers', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get<{ users: User[] }>('/users')
        return response.data.users
    } catch (error: any) {
        const message = getErrorMessage(error)
        return rejectWithValue(message)
    }
})

export const updateUserRole = createAsyncThunk(
    'users/updateUserRole',
    async (payload: UpdateRolePayload, { rejectWithValue }) => {
        try {
            const response = await api.patch<{ user: User }>(`/users/${payload.id}/role`, {
                isAdmin: payload.isAdmin,
            })
            return response.data.user
        } catch (error: any) {
            const message = getErrorMessage(error)
            return rejectWithValue(message)
        }
    },
)

const usersSlice = createSlice({
    name: 'users',
    initialState,
    reducers: {
        clearUsersError(state) {
            state.error = null
        },
    },
    extraReducers(builder) {
        builder
            .addCase(getAllUsers.pending, (state) => {
                state.listStatus = 'loading'
                state.error = null
            })
            .addCase(getAllUsers.fulfilled, (state, action) => {
                state.listStatus = 'succeeded'
                state.items = action.payload
            })
            .addCase(getAllUsers.rejected, (state, action) => {
                state.listStatus = 'failed'
                state.error = action.payload as string
            })
            .addCase(updateUserRole.pending, (state) => {
                state.updateStatus = 'loading'
                state.error = null
            })
            .addCase(updateUserRole.fulfilled, (state, action) => {
                state.updateStatus = 'succeeded'
                const updatedUser = action.payload
                const index = state.items.findIndex((u) => u.id === updatedUser.id)
                if (index !== -1) {
                    state.items[index] = updatedUser
                }
            })
            .addCase(updateUserRole.rejected, (state, action) => {
                state.updateStatus = 'failed'
                state.error = action.payload as string
            })
    },
})

export const { clearUsersError } = usersSlice.actions
export default usersSlice.reducer
