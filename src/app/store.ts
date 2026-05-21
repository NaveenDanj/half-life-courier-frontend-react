import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import shipmentsReducer from '../features/shipments/shipmentsSlice'
import usersReducer from '../features/users/usersSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    shipments: shipmentsReducer,
    users: usersReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
