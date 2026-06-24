import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { listProducts, createProduct } from '@/services/productService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const filters = {
      page: Number(searchParams.get('page') ?? 1),
      limit: Number(searchParams.get('limit') ?? 12),
      category: searchParams.get('category') ?? undefined,
      tags: searchParams.get('tags')?.split(',').filter(Boolean),
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      search: searchParams.get('search') ?? undefined,
      featured: searchParams.get('featured') === 'true' ? true : undefined,
    }

    const result = await listProducts(filters)
    return NextResponse.json(result)
  } catch (error) {
    logger.error({ error }, 'Failed to list products')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const createProductSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().min(10),
  price: z.number().positive(),
  images: z.array(z.string().url()).min(1),
  category: z.string(),
  tags: z.array(z.string()).optional(),
  variants: z.array(
    z.object({
      size: z.enum(['PP', 'P', 'M', 'G', 'GG', 'XGG']),
      color: z.string(),
      stock: z.number().min(0),
      sku: z.string(),
    }),
  ),
  featured: z.boolean().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const product = await createProduct(parsed.data)
    return NextResponse.json({ data: product }, { status: 201 })
  } catch (error) {
    logger.error({ error }, 'Failed to create product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
