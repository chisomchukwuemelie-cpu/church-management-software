
import { auth } from "@/auth";
import { NextResponse } from "next/server";

// Roles that are allowed to access the /admin dashboard
const ADMIN_ROLES = new Set([
    "HQ_ADMIN",
    "REGIONAL_ADMIN",
    "DISTRICT_ADMIN",
    "ZONAL_ADMIN",
    "CHURCH_ADMIN",
]);

export const proxy = auth((req) => {
    const isLoggedIn = !!req.auth;
    const { nextUrl } = req;
    const path = nextUrl.pathname;

    const userRole     = req.auth?.user?.role;
    const userUnitRole = req.auth?.user?.unitRole ?? "CHURCH_ADMIN";

    const isPublicRoute =
        path === "/login" ||
        path === "/signup" ||
        path.startsWith("/api/auth") ||
        path === "/" ||
        path === "/check-in" ||
        path === "/first-timer" ||
        path === "/scan" ||
        path === "/register-unit" ||  // unit self-registration
        path === "/pricing";           // public pricing page

    const isAppRoute   = path.startsWith("/app");
    const isAdminRoute = path.startsWith("/admin");

    // ── Redirect unauthenticated users ──────────────────────────────
    if ((isAppRoute || isAdminRoute) && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // ── Restrict /admin to admin-level roles ────────────────────────
    if (isAdminRoute && isLoggedIn) {
        const hasAdminAccess =
            ADMIN_ROLES.has(userUnitRole) ||
            userRole === "ADMIN" ||
            userRole === "SUPER_ADMIN";

        if (!hasAdminAccess) {
            // Cell leaders & member portal go to /app
            return NextResponse.redirect(new URL("/app", nextUrl));
        }
    }

    // ── Restrict /app/cell-leader to CELL_LEADER role ───────────────
    if (path.startsWith("/app/cell-leader") && isLoggedIn) {
        if (userUnitRole !== "CELL_LEADER") {
            return NextResponse.redirect(new URL("/admin", nextUrl));
        }
    }

    // ── Redirect logged-in users away from auth pages ───────────────
    if (isLoggedIn && (path === "/login" || path === "/signup")) {
        const isAdmin =
            ADMIN_ROLES.has(userUnitRole) ||
            userRole === "ADMIN" ||
            userRole === "SUPER_ADMIN";

        const redirectUrl = isAdmin ? "/admin" : "/app";
        return NextResponse.redirect(new URL(redirectUrl, nextUrl));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
