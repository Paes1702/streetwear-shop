import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/db'
import { UserModel } from '@/models/User'
import type { IAddress } from '@/types'

const SALT_ROUNDS = 12

export async function createUser(data: { name: string; email: string; password: string }) {
  await connectDB()
  const email = data.email.toLowerCase()
  const existing = await UserModel.findOne({ email })
  if (existing) throw new Error('Email already registered')

  const hashed = await bcrypt.hash(data.password, SALT_ROUNDS)
  const user = await UserModel.create({ ...data, email, password: hashed })

  return { id: user._id, name: user.name, email: user.email, role: user.role }
}

export async function getUserById(id: string) {
  await connectDB()
  return UserModel.findById(id)
    .select('-password -__v')
    .populate('wishlist', 'name slug price images')
    .lean()
}

export async function updateUser(
  id: string,
  data: { name?: string; image?: string; addresses?: IAddress[] },
) {
  await connectDB()
  return UserModel.findByIdAndUpdate(id, data, { new: true })
    .select('-password -__v')
    .lean()
}

export async function toggleWishlist(userId: string, productId: string) {
  await connectDB()
  const user = await UserModel.findById(userId)
  if (!user) throw new Error('User not found')

  const idx = user.wishlist.findIndex((id: unknown) => id?.toString() === productId)
  if (idx >= 0) {
    user.wishlist.splice(idx, 1)
  } else {
    user.wishlist.push(productId as unknown as never)
  }
  await user.save()
  return user.wishlist
}

export async function listUsers(page = 1, limit = 20) {
  await connectDB()
  const skip = (page - 1) * limit
  const [users, total] = await Promise.all([
    UserModel.find().select('-password -__v').skip(skip).limit(limit).lean(),
    UserModel.countDocuments(),
  ])
  return { users, total, page, pages: Math.ceil(total / limit) }
}
