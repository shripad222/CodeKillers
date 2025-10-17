export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'

export type Role = 'donor' | 'hospital' | 'blood-bank' | 'ngo'

export interface ProfileSummary {
  id: string
  role: Role
  name: string
  email: string
  phone?: string
  address?: string
  bloodType?: BloodType
  isAvailable?: boolean
  coordinates?: [number, number]
  donationCount?: number
  lastDonation?: string
  eligibleDate?: string
}

export interface InventoryItem {
  blood_type: BloodType
  quantity: number
  expiry_date: string
  last_updated: string
}

export interface EmergencyRequestResponse {
  id: string
}

export interface LoginResponse {
  token: string
  user: { id: string; email: string; role: Role }
}

export interface OtpSendResponse { ok: boolean }
