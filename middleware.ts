import { JWT } from "next-auth/jwt"
import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"
import { IUser } from "./modules/user/interfaces"
import { TRole } from "./modules/shared/interfaces"

const routePermissions = [
  {
    path: "/dashboard",
    allowedRoles: ["admin", "hr"],
  },
  {
    path: "/request",
    allowedRoles: ["*"],
  },
  {
    path: "/user",
    allowedRoles: ["admin", "hr"],
  },
  {
    path: "/vehicle",
    allowedRoles: ["admin", "hr"],
  },
  {
    path: "/branch",
    allowedRoles: ["admin", "hr"],
  },
  {
    path: "/department",
    allowedRoles: ["admin", "hr"],
  },

  {
    path: "/approval",
    allowedRoles: ["user"],
  },
  {
    path: "/endorsement",
    allowedRoles: ["user"],
  },
  {
    path: "/history",
    allowedRoles: ["user", "monitoring"],
  },
  {
    path: "/log",
    allowedRoles: ["admin"],
  },
]

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl
    const TOKEN = req.nextauth.token as JWT & { user?: IUser }
    const ROLE = TOKEN?.user?.role

    // Helper function to check route permissions
    const isAuthorized = (path: string, role: TRole | undefined) =>
      routePermissions.some(
        (route) =>
          path.startsWith(route.path) &&
          (route.allowedRoles.includes("*") ||
            route.allowedRoles.includes(role || ""))
      )

    // Redirect authenticated users from `/` to `/dashboard`
    if (pathname === "/" && TOKEN) {
      if (ROLE === "user" || ROLE === "monitoring")
        return NextResponse.redirect(new URL("/request", req.url))
      else return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    // Block unauthenticated users from accessing protected routes
    if (!TOKEN && pathname !== "/") {
      return NextResponse.redirect(new URL("/", req.url))
    }

    // Check if user has permission to access the route
    if (TOKEN && !isAuthorized(pathname, ROLE)) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: () => true, // Authorization is handled manually
    },
  }
)

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/approval/:path*",
    "/branch/:path*",
    "/department/:path*",
    "/dashboard/:path*",
    "/endorsement/:path*",
    "/history/:path*",
    "/log/:path*",
    "/request/:path*",
    "/user/:path*",
    "/vehicle/:path*",
  ],
}
