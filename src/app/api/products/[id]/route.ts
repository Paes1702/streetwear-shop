import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { getProductById, getProductBySlug, updateProduct, deleteProduct } from '@/services/productService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const isSlug = isNaN(Number(id)) && !id.match(/^[0-9a-fA-F]{24}$/)
    const product = isSlug
      ? await getProductBySlug(id)
      : await getProductById(id)

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    return NextResponse.json({ data: product })
  } catch (error) {
    logger.error({ error }, 'Failed to get product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const updateProductSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  description: z.string().min(10).optional(),
  price: z.number().positive().optional(),
  images: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  variants: z.array(z.object({
    size: z.enum(['PP', 'P', 'M', 'G', 'GG', 'XGG']),
    color: z.string(),
    stock: z.number().min(0),
    sku: z.string(),
  })).optional(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
})

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const parsed = updateProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const product = await updateProduct(id, parsed.data)
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    return NextResponse.json({ data: product })
  } catch (error) {
    logger.error({ error }, 'Failed to update product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    await deleteProduct(id)
    return NextResponse.json({ message: 'Product deactivated' })
  } catch (error) {
    logger.error({ error }, 'Failed to delete product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
