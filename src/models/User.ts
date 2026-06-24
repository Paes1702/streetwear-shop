import mongoose, { Schema, model, models } from 'mongoose'
import type { IAddress } from '@/types'

const AddressSchema = new Schema<IAddress>({
  label: { type: String, required: true },
  cep: { type: String, required: true },
  street: { type: String, required: true },
  number: { type: String, required: true },
  complement: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
})

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    addresses: [AddressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    image: String,
  },
  { timestamps: true },
)

UserSchema.index({ email: 1 })

export const UserModel = models.User || model('User', UserSchema)
