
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
                try {
                    const parsed = loginSchema.safeParse(credentials);
                    if (!parsed.success) return null;

                    const { email, password } = parsed.data;

                    const user = await prisma.user.findUnique({
                        where: { email },
                        include: { tenant: true },
                    });

                    if (!user) return null;

                    const passwordsMatch = await bcrypt.compare(password, user.passwordHash);
                    if (!passwordsMatch) return null;

                    return {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        unitRole: (user as any).unitRole ?? "CHURCH_ADMIN",
                        tenantId: (user as any).tenantId,
                        unitType: (user as any).tenant?.unitType ?? "LOCAL_CHURCH",
                    };
                } catch (error) {
                    console.error("AUTH ERROR: Database connection failed during authorize.", error);
                    return null;
                }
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
                token.id = user.id;
                token.role = user.role;
                token.unitRole = (user as any).unitRole;
                token.tenantId = (user as any).tenantId;
                token.unitType = (user as any).unitType;
            }
            return token;
        },
        session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                session.user.unitRole = token.unitRole as string;
                session.user.tenantId = token.tenantId as string;
                session.user.unitType = token.unitType as string;
            }
            return session;
        }
    },
    session: { strategy: "jwt" },
    secret: process.env.AUTH_SECRET
});
