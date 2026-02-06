
import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
    /**
     * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
     */
    interface Session {
        user: {
            /** The user's role. */
            role: string
            /** The user's tenant ID. */
            tenantId: string | null
            id: string
        } & DefaultSession["user"]
    }

    interface User {
        role: string
        tenantId: string | null
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: string
        tenantId: string | null
        id: string
    }
}
