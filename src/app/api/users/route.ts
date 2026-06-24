import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { createUser, listUsers } from '@/services/userService'
import { logger } from '@/lib/logger'

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase and number',
  ),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const user = await createUser(parsed.data)
    return NextResponse.json({ data: user }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error({ error }, 'Failed to create user')
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const page = Number(request.nextUrl.searchParams.get('page') ?? 1)
    const result = await listUsers(page)
    return NextResponse.json(result)
  } catch (error) {
    logger.error({ error }, 'Failed to list users')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
