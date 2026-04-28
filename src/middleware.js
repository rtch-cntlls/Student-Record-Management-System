import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export default async function middleware(request) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const url = new URL(request.url)

  console.log("Middleware checking path:", url.pathname, "User found:", !!user)

  if (!user && (url.pathname.startsWith('/Form137') || url.pathname.startsWith('/Inventory'))) {
    return NextResponse.redirect(new URL('/Auth', request.url))
  }

  if (user && url.pathname === '/Auth') {
    return NextResponse.redirect(new URL('/Form137/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}