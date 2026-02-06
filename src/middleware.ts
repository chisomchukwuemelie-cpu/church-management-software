import { auth } from "@/auth";
import { NextRequest } from "next/server";

export const middleware = auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const role = (req.auth?.user as any)?.role;

    const isAppPath = nextUrl.pathname.startsWith("/app");
    const isLoginPath = nextUrl.pathname === "/login";

    const isPublicPath = nextUrl.pathname === "/" ||
        nextUrl.pathname === "/login" ||
        nextUrl.pathname === "/signup" ||
        nextUrl.pathname === "/register-church" ||
        nextUrl.pathname === "/demo";

    // 1. Redirect unauthenticated to login (PROTECT ALL OTHER ROUTES)
    if (!isLoggedIn && !isPublicPath) {
        return Response.redirect(new URL("/login", nextUrl));
    }

    // 2. Redirect logged in users away from login or landing page to their respective dashboards
    if (isLoggedIn && (isLoginPath || nextUrl.pathname === "/")) {
        console.error("MIDDLEWARE DEBUG >>> User email:", req.auth?.user?.email);
        console.error("MIDDLEWARE DEBUG >>> User role from session:", role);
        console.error("MIDDLEWARE DEBUG >>> nextUrl.pathname:", nextUrl.pathname);

        if (role === "SUPER_ADMIN") {
            console.error("MIDDLEWARE DEBUG >>> Redirecting to /super-admin");
            return Response.redirect(new URL("/super-admin", nextUrl));
        }
        if (role === "ADMIN") {
            console.error("MIDDLEWARE DEBUG >>> Redirecting to /admin");
            return Response.redirect(new URL("/admin", nextUrl));
        }

        console.error("MIDDLEWARE DEBUG >>> No admin role found, defaulting to /app");
        return Response.redirect(new URL("/app", nextUrl));
    }

    // 3. Prevent members from accessing Admin paths
    if (isLoggedIn && role === "USER" && !isAppPath) {
        return Response.redirect(new URL("/app", nextUrl));
    }

    // 4. (Optional) Prevent Admin from accessing App paths if preferred
    // For now, let admins access the app to check it out
    return;
});

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|.*\\.png$|favicon.ico$).*)'],
};
