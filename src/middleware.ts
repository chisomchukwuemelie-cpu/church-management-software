
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
    const isLoggedIn = !!req.auth;
    const { nextUrl } = req;
    const path = nextUrl.pathname;

    const isPublicRoute =
        path === "/login" ||
        path === "/signup" ||
        path.startsWith("/api/auth") ||
        path === "/" ||
        path === "/check-in" ||
        path === "/first-timer" ||
        path === "/scan";

    const isAppRoute = path.startsWith("/app");
    const isAdminRoute = path.startsWith("/admin");

    if (isAppRoute && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    if (isAdminRoute && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // Restrict Admin routes to specific roles
    if (isAdminRoute && isLoggedIn) {
        const userRole = req.auth?.user?.role;
        // console.log("Middleware: Admin Route Access Check for:", userRole);

        if (userRole !== "ADMIN" && userRole !== "SUPER_ADMIN") {
            return NextResponse.redirect(new URL("/app", nextUrl));
        }
    }

    // Prevent regular users from staying on login/signup if already logged in
    if (isLoggedIn && (path === "/login" || path === "/signup")) {
        const redirectUrl = req.auth?.user?.role === "ADMIN" || req.auth?.user?.role === "SUPER_ADMIN"
            ? "/admin"
            : "/app";
        return NextResponse.redirect(new URL(redirectUrl, nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
