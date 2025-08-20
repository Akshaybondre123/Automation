import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protected dashboard routes
  if (pathname.startsWith("/dashboard")) {
    // In a real app, you'd validate the JWT token here
    // For now, we'll let the client-side AuthGuard handle it
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
