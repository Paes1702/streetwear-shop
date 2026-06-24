import mongoose, { Schema, model, models } from 'mongoose'
import type { ProductSize } from '@/types'

const SIZES: ProductSize[] = ['PP', 'P', 'M', 'G', 'GG', 'XGG']

const VariantSchema = new Schema({
  size: { type: String, enum: SIZES, required: true },
  color: { type: String, required: true },
  stock: { type: Number, required: true, min: 0 },
  sku: { type: String, required: true },
})

const ReviewSchema = new Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
})

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    images: [{ type: String }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: [{ type: String, lowercase: true }],
    variants: [VariantSchema],
    reviews: [ReviewSchema],
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

ProductSchema.index({ slug: 1 })
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' })
ProductSchema.index({ category: 1, active: 1 })
ProductSchema.index({ price: 1 })

export const ProductModel = models.Product || model('Product', ProductSchema)
