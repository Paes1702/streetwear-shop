import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import type { NextAuthRequest } from 'next-auth'
import { rateLimit } from '@/lib/ratelimit'

export default auth((request: NextAuthRequest) => {
  const { pathname } = request.nextUrl

  const rateLimitResponse = rateLimit(request)
  if (rateLimitResponse) return rateLimitResponse

  const session = request.auth

  const isAdminPage = pathname.startsWith('/admin')
  const isProtectedPage = pathname.startsWith('/conta')
  const isProtectedApi =
    pathname.startsWith('/api/orders') ||
    pathname.startsWith('/api/users') ||
    pathname.startsWith('/api/upload') ||
    pathname.startsWith('/api/cart')

  if (isAdminPage || pathname.startsWith('/api/admin')) {
    if (!session?.user || session.user.role !== 'admin') {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  if (isProtectedPage || isProtectedApi) {
    if (!session?.user) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public).*)'],
}
