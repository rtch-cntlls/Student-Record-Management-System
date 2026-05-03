import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function middleware(request) {
  let response = NextResponse.next()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value
        },
        set(name, value, options) {
          response.cookies.set(name, value, options)
        },
        remove(name, options) {
          response.cookies.set(name, '', options)
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user

  const { pathname } = request.nextUrl

  // 🚫 Not logged in → block protected routes
  if (!user && (pathname.startsWith('/Form137') || pathname.startsWith('/Inventory'))) {
    return NextResponse.redirect(new URL('/Auth', request.url))
  }

  // 🔁 Logged in → prevent going back to login
  if (user && pathname === '/Auth') {
    return NextResponse.redirect(new URL('/Form137/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/Form137/:path*',
    '/Inventory/:path*',
    '/Auth',
  ],
}