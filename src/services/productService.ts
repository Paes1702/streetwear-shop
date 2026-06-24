import { connectDB } from '@/lib/db'
import { ProductModel } from '@/models/Product'
import { CategoryModel } from '@/models/Category'
import { slugify } from '@/lib/utils'

export interface ProductFilters {
  page?: number
  limit?: number
  category?: string
  tags?: string[]
  minPrice?: number
  maxPrice?: number
  search?: string
  featured?: boolean
}

export async function listProducts(filters: ProductFilters = {}) {
  await connectDB()

  const { page = 1, limit = 12, category, tags, minPrice, maxPrice, search, featured } = filters

  const query: Record<string, unknown> = { active: true }

  if (category) query.category = category
  if (tags?.length) query.tags = { $in: tags }
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {}
    if (minPrice !== undefined) (query.price as Record<string, number>).$gte = minPrice
    if (maxPrice !== undefined) (query.price as Record<string, number>).$lte = maxPrice
  }
  if (featured !== undefined) query.featured = featured
  if (search) query.$text = { $search: search }

  const skip = (page - 1) * limit

  const [products, total] = await Promise.all([
    ProductModel.find(query)
      .populate('category', 'name slug')
      .select('-__v')
      .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ProductModel.countDocuments(query),
  ])

  return { products, total, page, limit, pages: Math.ceil(total / limit) }
}

export async function getProductBySlug(slug: string) {
  await connectDB()
  return ProductModel.findOne({ slug, active: true })
    .populate('category', 'name slug')
    .populate('reviews.user', 'name image')
    .select('-__v')
    .lean()
}

export async function getProductById(id: string) {
  await connectDB()
  return ProductModel.findById(id).populate('category', 'name slug').select('-__v').lean()
}

export async function createProduct(data: Record<string, unknown>) {
  await connectDB()
  const slug = slugify(data.name as string)
  const doc = await ProductModel.create({ ...data, slug })
  const obj = doc.toObject()
  delete obj.__v
  return obj
}

export async function updateProduct(id: string, data: Record<string, unknown>) {
  await connectDB()
  if (data.name) data.slug = slugify(data.name as string)
  return ProductModel.findByIdAndUpdate(id, data, { new: true }).select('-__v').lean()
}

export async function deleteProduct(id: string) {
  await connectDB()
  return ProductModel.findByIdAndUpdate(id, { active: false }, { new: true })
}

export async function listCategories() {
  await connectDB()
  return CategoryModel.find().select('-__v').lean()
}

export async function createCategory(data: { name: string; image?: string }) {
  await connectDB()
  const slug = slugify(data.name)
  return CategoryModel.create({ ...data, slug })
}
