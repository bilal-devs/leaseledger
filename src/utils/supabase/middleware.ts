import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Redirect unauthenticated users from protected routes
  if (!user && (pathname.startsWith('/admin') || pathname.startsWith('/owner') || pathname.startsWith('/tenant'))) {
    if (pathname === '/admin-register') {
      return supabaseResponse
    }
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user) {
    let { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, is_approved')
      .eq('id', user.id)
      .single()
    
    // Self-healing: If profile is missing but user exists, create it using metadata
    if (!profile && !profileError) {
      // Sometimes .single() returns no error but null data if no rows
    }

    if (profileError && profileError.code === 'PGRST116') { // Record not found
      console.log('Middleware: Profile missing for user', user.id, 'Creating fallback profile...')
      const role = user.user_metadata?.role || 'TENANT'
      const fullName = user.user_metadata?.full_name || 'Unnamed User'
      
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email,
          full_name: fullName,
          role: role,
          is_approved: role === 'ADMIN' // Only auto-approve admins constructed this way
        })
        .select('role, is_approved')
        .single()
      
      if (!createError) {
        profile = newProfile
      } else {
        console.error('Middleware: Failed to create fallback profile:', createError.message)
      }
    }

    if (profile) {
      // Pending approval check
      if (!profile.is_approved) {
        if (pathname !== '/pending') {
          const url = request.nextUrl.clone()
          url.pathname = '/pending'
          return NextResponse.redirect(url)
        }
        return supabaseResponse // Allow them to stay on /pending
      } else if (pathname === '/pending') {
        const url = request.nextUrl.clone()
        url.pathname = `/${profile.role.toLowerCase()}`
        return NextResponse.redirect(url)
      }

      // Role enforcement
      if (pathname.startsWith('/admin') && profile.role !== 'ADMIN') {
        const url = request.nextUrl.clone()
        url.pathname = `/${profile.role.toLowerCase()}`
        return NextResponse.redirect(url)
      }
      if (pathname.startsWith('/owner') && profile.role !== 'OWNER' && profile.role !== 'ADMIN') {
        const url = request.nextUrl.clone()
        url.pathname = `/${profile.role.toLowerCase()}`
        return NextResponse.redirect(url)
      }
      if (pathname.startsWith('/tenant') && profile.role !== 'TENANT' && profile.role !== 'ADMIN') {
        const url = request.nextUrl.clone()
        url.pathname = `/${profile.role.toLowerCase()}`
        return NextResponse.redirect(url)
      }
      
      // Redirect from root or login to dashboard
      if (pathname === '/login' || pathname === '/') {
        const url = request.nextUrl.clone()
        url.pathname = `/${profile.role.toLowerCase()}`
        return NextResponse.redirect(url)
      }
    } else {
      console.warn('Middleware: User authenticated but no profile found/created.', user.id)
    }
  }

  return supabaseResponse
}
