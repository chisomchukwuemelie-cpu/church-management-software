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
        nextUrl.pathname === "/demo";

    // 1. Redirect unauthenticated to login (PROTECT ALL OTHER ROUTES)
    if (!isLoggedIn && !isPublicPath) {
        return Response.redirect(new URL("/login", nextUrl));
    }

    // 2. Redirect logged in users away from login page
    if (isLoggedIn && isLoginPath) {
        if (role === "ADMIN") return Response.redirect(new URL("/admin", nextUrl));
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
