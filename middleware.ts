// middleware.ts
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookies) => {
          cookies.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  // Proteksi admin
  if (path.startsWith("/admin") && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Proteksi ortu (kecuali /ortu/login)
  if (path.startsWith("/ortu/dashboard") && !user) {
    return NextResponse.redirect(new URL("/ortu/login", request.url));
  }

  // Kalau sudah login & buka /ortu/login → redirect ke dashboard
  if (path === "/ortu/login" && user) {
    return NextResponse.redirect(new URL("/ortu/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/ortu/dashboard/:path*", "/ortu/login"],
};