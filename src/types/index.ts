import type { Types } from 'mongoose'

export type UserRole = 'customer' | 'admin'

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentMethod = 'pix' | 'credit_card' | 'debit_card' | 'boleto'

export type ProductSize = 'PP' | 'P' | 'M' | 'G' | 'GG' | 'XGG'

export interface IAddress {
  label: string
  cep: string
  street: string
  number: string
  complement?: string
  city: string
  state: string
}

export interface IVariant {
  size: ProductSize
  color: string
  stock: number
  sku: string
}

export interface IReview {
  _id?: Types.ObjectId
  user: Types.ObjectId
  rating: number
  comment: string
  createdAt: Date
}

export interface IOrderItem {
  product: Types.ObjectId
  name: string
  price: number
  quantity: number
  size: string
  color: string
  image: string
}

export interface IPayment {
  method: PaymentMethod
  mpPaymentId?: string
  mpStatus?: string
  pixQrCode?: string
  pixQrCodeBase64?: string
  boletoUrl?: string
  paidAt?: Date
}

export interface CartItem {
  productId: string
  slug: string
  name: string
  price: number
  image: string
  size: string
  color: string
  quantity: number
  stock: number
}

export interface ShippingRegion {
  states: string[]
  cost: number
  label: string
}

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}
