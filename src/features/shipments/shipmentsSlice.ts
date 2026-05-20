import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { api, getErrorMessage } from '../../lib/api'
import type { Shipment, ShipmentStatus } from '../../types'

export interface ShipmentFormValues {
    senderName: string
    senderAddress: string
    recipientName: string
    recipientAddress: string
    details: string
}

interface UpdateStatusPayload {
    id: string
    status: ShipmentStatus
}

interface ShipmentsState {
    items: Shipment[]
    trackedShipment: Shipment | null
    listStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    actionStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    trackingStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    error: string | null
}

const initialState: ShipmentsState = {
    items: [],
    trackedShipment: null,
    listStatus: 'idle',
    actionStatus: 'idle',
    trackingStatus: 'idle',
    error: null,
}

export const fetchShipments = createAsyncThunk('shipments/fetchShipments', async () => {
    const response = await api.get<{ shipments: Shipment[] }>('/shipments')
    return response.data.shipments
})

export const createShipment = createAsyncThunk(
    'shipments/createShipment',
    async (values: ShipmentFormValues) => {
        const response = await api.post<{ shipment: Shipment }>('/shipments', values)
        return response.data.shipment
    },
)

export const trackShipment = createAsyncThunk('shipments/trackShipment', async (trackingNumber: string) => {
    const response = await api.get<{ shipment: Shipment }>(`/shipments/track/${trackingNumber}`)
    return response.data.shipment
})

export const updateShipmentStatus = createAsyncThunk(
    'shipments/updateShipmentStatus',
    async (payload: UpdateStatusPayload) => {
        const response = await api.patch<{ shipment: Shipment }>(`/shipments/${payload.id}/status`, {
            status: payload.status,
        })
        return response.data.shipment
    },
)

const shipmentsSlice = createSlice({
    name: 'shipments',
    initialState,
    reducers: {
        clearTrackedShipment(state) {
            state.trackedShipment = null
        },
        clearShipmentError(state) {
            state.error = null
        },
    },
    extraReducers(builder) {
        builder
            .addCase(fetchShipments.pending, (state) => {
                state.listStatus = 'loading'
                state.error = null
            })
            .addCase(fetchShipments.fulfilled, (state, action: PayloadAction<Shipment[]>) => {
                state.listStatus = 'succeeded'
                state.items = action.payload
            })
            .addCase(fetchShipments.rejected, (state, action) => {
                state.listStatus = 'failed'
                state.error = getErrorMessage(action.error)
            })
            .addCase(createShipment.pending, (state) => {
                state.actionStatus = 'loading'
                state.error = null
            })
            .addCase(createShipment.fulfilled, (state, action: PayloadAction<Shipment>) => {
                state.actionStatus = 'succeeded'
                state.items = [action.payload, ...state.items]
            })
            .addCase(createShipment.rejected, (state, action) => {
                state.actionStatus = 'failed'
                state.error = getErrorMessage(action.error)
            })
            .addCase(trackShipment.pending, (state) => {
                state.trackingStatus = 'loading'
                state.error = null
            })
            .addCase(trackShipment.fulfilled, (state, action: PayloadAction<Shipment>) => {
                state.trackingStatus = 'succeeded'
                state.trackedShipment = action.payload
            })
            .addCase(trackShipment.rejected, (state, action) => {
                state.trackingStatus = 'failed'
                state.error = getErrorMessage(action.error)
            })
            .addCase(updateShipmentStatus.pending, (state) => {
                state.actionStatus = 'loading'
                state.error = null
            })
            .addCase(updateShipmentStatus.fulfilled, (state, action: PayloadAction<Shipment>) => {
                state.actionStatus = 'succeeded'
                state.items = state.items.map((shipment) =>
                    shipment.id === action.payload.id ? action.payload : shipment,
                )
                if (state.trackedShipment?.id === action.payload.id) {
                    state.trackedShipment = action.payload
                }
            })
            .addCase(updateShipmentStatus.rejected, (state, action) => {
                state.actionStatus = 'failed'
                state.error = getErrorMessage(action.error)
            })
    },
})

export const { clearTrackedShipment, clearShipmentError } = shipmentsSlice.actions

export default shipmentsSlice.reducer
