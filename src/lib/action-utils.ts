
export type ActionResult<T> = {
    success: boolean;
    data?: T;
    error?: string;
    code?: string;
};

export async function wrapAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
    try {
        const result = await fn();
        return { success: true, data: result };
    } catch (error: any) {
        console.error("Action Error:", error);

        // Handle specific error types
        if (error.message?.includes("not authenticated")) {
            return { success: false, error: "Unauthorized access", code: "UNAUTHORIZED" };
        }

        if (error.code === "P2002") {
            return { success: false, error: "A record with this value already exists", code: "CONFLICT" };
        }

        return {
            success: false,
            error: process.env.NODE_ENV === "development" ? error.message : "An unexpected error occurred",
            code: "INTERNAL_ERROR"
        };
    }
}
