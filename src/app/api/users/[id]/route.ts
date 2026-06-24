import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { getUserById, updateUser, toggleWishlist } from '@/services/userService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    if (session.user.id !== id && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const user = await getUserById(id)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({ data: user })
  } catch (error) {
    logger.error({ error }, 'Failed to get user')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  image: z.string().url().optional(),
  addresses: z.array(z.object({
    label: z.string(),
    cep: z.string(),
    street: z.string(),
    number: z.string(),
    complement: z.string().optional(),
    city: z.string(),
    state: z.string().length(2),
  })).optional(),
  wishlistToggle: z.string().optional(),
})

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    if (session.user.id !== id && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { wishlistToggle, ...rest } = parsed.data

    if (wishlistToggle) {
      const wishlist = await toggleWishlist(id, wishlistToggle)
      return NextResponse.json({ data: { wishlist } })
    }

    const user = await updateUser(id, rest)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({ data: user })
  } catch (error) {
    logger.error({ error }, 'Failed to update user')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
