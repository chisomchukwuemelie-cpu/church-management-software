
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

// Schema for login validation
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
});

export const { auth, signIn, signOut, handlers } = NextAuth({
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            authorize: async (credentials) => {
                console.log("AUTH DEBUG: Login attempt for:", credentials?.email);

                const parsed = loginSchema.safeParse(credentials);
                if (!parsed.success) {
                    console.log("AUTH DEBUG: Zod parsing failed", parsed.error);
                    return null;
                }

                const { email, password } = parsed.data;

                const user = await prisma.user.findUnique({
                    where: { email },
                    include: { tenant: true } // Include tenant to debug relationship
                });

                if (!user) {
                    console.log("AUTH DEBUG: User not found in DB");
                    return null;
                }

                console.log(`AUTH DEBUG: User found: ${user.email}, Role: ${user.role}, Tenant: ${user.tenant?.name}`);

                const passwordsMatch = await bcrypt.compare(password, user.passwordHash);

                if (!passwordsMatch) {
                    console.log("AUTH DEBUG: Password mismatch");
                    return null;
                }

                console.log("AUTH DEBUG: Password match! Returning user session.");

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    tenantId: (user as any).tenantId,
                };
            }
        })
    ],
    pages: {
        signIn: "/login",
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isPublicRoute = nextUrl.pathname === "/" ||
                nextUrl.pathname === "/login" ||
                nextUrl.pathname === "/signup" ||
                nextUrl.pathname === "/register-church" ||
                nextUrl.pathname === "/demo";

            if (isPublicRoute) return true;
            if (isLoggedIn) return true;
            return false;
        },
        jwt({ token, user }) {
            if (user) {
                // console.log("AUTH DEBUG >>> JWT Callback (Initial). User Role:", user.role);
                token.id = user.id;
                token.role = user.role;
                token.tenantId = user.tenantId;
            }
            return token;
        },
        session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                session.user.tenantId = token.tenantId as string;
            }
            return session;
        }
    },
    session: { strategy: "jwt" },
    secret: process.env.AUTH_SECRET || "super-secret-key-change-me"
});
