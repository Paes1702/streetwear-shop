import { Schema, model, models } from 'mongoose'

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    image: String,
  },
  { timestamps: true },
)

CategorySchema.index({ slug: 1 })

export const CategoryModel = models.Category || model('Category', CategorySchema)
