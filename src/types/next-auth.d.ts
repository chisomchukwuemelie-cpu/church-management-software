
import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
    /**
     * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
     */
    interface Session {
        user: {
            /** The user's legacy role. */
            role: string
            /** The user's tenant ID. */
            tenantId: string | null
            /** Hierarchy role: HQ_ADMIN | REGIONAL_ADMIN | DISTRICT_ADMIN | ZONAL_ADMIN | CHURCH_ADMIN | CELL_LEADER */
            unitRole: string | null
            /** The unit type of the user's tenant: HQ | REGION | DISTRICT | ZONE | LOCAL_CHURCH */
            unitType: string | null
            id: string
        } & DefaultSession["user"]
    }

    interface User {
        role: string
        tenantId: string | null
        unitRole: string | null
        unitType: string | null
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: string
        tenantId: string | null
        unitRole: string | null
        unitType: string | null
        id: string
    }
}
