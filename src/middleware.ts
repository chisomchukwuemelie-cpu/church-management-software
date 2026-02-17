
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
        path === "/";

    const isAppRoute = path.startsWith("/app");
    const isAdminRoute = path.startsWith("/admin");

    if (isAppRoute && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    if (isAdminRoute && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // Optional: Restrict Admin routes to specific roles if needed
    // if (isAdminRoute && isLoggedIn && req.auth?.user?.role !== "ADMIN" && req.auth?.user?.role !== "SUPERADMIN") {
    //   return NextResponse.redirect(new URL("/app", nextUrl));
    // }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
