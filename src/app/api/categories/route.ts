import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { listCategories, createCategory } from '@/services/productService'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    const categories = await listCategories()
    return NextResponse.json({ data: categories })
  } catch (error) {
    logger.error({ error }, 'Failed to list categories')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const createCategorySchema = z.object({
  name: z.string().min(2).max(50),
  image: z.string().url().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createCategorySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const category = await createCategory(parsed.data)
    return NextResponse.json({ data: category }, { status: 201 })
  } catch (error) {
    logger.error({ error }, 'Failed to create category')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
