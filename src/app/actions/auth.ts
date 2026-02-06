"use server";

export async function registerUser(formData: FormData) {
    console.error("DEPRECATED: registerUser called. This flow is obsolete.");
    return { success: false, error: "This signup method is deprecated. Please ask your admin for an invite link." };
}

export async function registerAdmin(formData: FormData) {
    console.error("DEPRECATED: registerAdmin called. Use registerTenant instead.");
    return { success: false, error: "Use /register-church to create a new organization." };
}
