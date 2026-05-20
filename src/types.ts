export type Role = 'USER' | 'ADMIN'

export type ShipmentStatus = 'PENDING' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED'

export interface User {
  id: string
  email: string
  name: string | null
  address: string | null
  isAdmin: boolean
}

export interface Shipment {
  id: string
  trackingNumber: string
  senderName: string
  senderAddress: string
  recipientName: string
  recipientAddress: string
  details: string
  status: ShipmentStatus
  userId: string
  createdAt: string
  updatedAt: string
}

export interface AuthSession {
  token: string
  user: User
}
