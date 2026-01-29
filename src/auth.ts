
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
                const parsed = loginSchema.safeParse(credentials);
                if (!parsed.success) return null;

                const { email, password } = parsed.data;

                const user = await prisma.user.findUnique({
                    where: { email },
                });

                if (!user) return null;

                const passwordsMatch = await bcrypt.compare(password, user.passwordHash);

                if (!passwordsMatch) return null;

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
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
            const isOnDashboard = nextUrl.pathname !== "/login";

            if (isOnDashboard) {
                if (isLoggedIn) return true;
                return false; // Redirect unauthenticated users to login page
            } else if (isLoggedIn) {
                return Response.redirect(new URL("/", nextUrl));
            }
            return true;
        },
        jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                (token as any).role = (user as any).role;
            }
            return token;
        },
        session({ session, token }) {
            if (session.user && token.id) {
                (session.user as any).id = token.id as string;
                (session.user as any).role = (token as any).role as string;
            }
            return session;
        }
    },
    session: { strategy: "jwt" },
    secret: process.env.AUTH_SECRET || "super-secret-key-change-me"
});
