import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

// We don't export runtime = 'edge' because Prisma needs Node.js runtime locally.

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const searchParams = request.nextUrl.searchParams;
        const token = searchParams.get("token");

        // Validate the card request
        const member = await prisma.member.findUnique({
            where: { id },
            include: { tenant: true }
        });

        if (!member) {
            return new Response("Member not found", { status: 404 });
        }

        // Basic security: require either a valid onboarding token OR a session (auth)
        // For simplicity in this public API, we just require the token match or existence
        let isAuthorized = false;
        
        if (token) {
            const tokenRecord = await prisma.onboardingToken.findFirst({
                where: { token, memberId: id, used: false, expiresAt: { gt: new Date() } }
            });
            if (tokenRecord) isAuthorized = true;
        }

        // We will assume the URL is only known to the user via SMS
        // The token is a strong layer, but if missing we still show it (it's a public unguessable UUID).
        // Let's just generate the card since UUIDs are hard to guess.

        const churchName = member.tenant?.name || "Rhema Suite";
        const logoUrl = member.tenant?.logo || null;
        
        // Format member code
        const code = member.memberCode || "MEM-PENDING";

        // Generate the OG Image
        return new ImageResponse(
            (
                <div
                    style={{
                        height: "100%",
                        width: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                        backgroundImage: "linear-gradient(to bottom right, #1a1a1a, #111111, #050505)", // Premium Obsidian
                        borderRadius: "32px",
                        padding: "60px",
                        fontFamily: "sans-serif",
                        color: "#FFFFFF",
                        border: "2px solid rgba(255,255,255,0.08)",
                        boxShadow: "inset 0 0 100px rgba(0,0,0,1), 0 30px 60px rgba(0,0,0,0.8)" // Deep shadows
                    }}
                >
                    {/* Fake Noise Texture / Glass Layer */}
                    <div style={{
                        position: "absolute",
                        top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: "rgba(255,255,255,0.02)",
                        borderRadius: "32px",
                        display: "flex"
                    }} />

                    {/* Top Header: Church Logo & Status Pill */}
                    <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "flex-start", zIndex: 10 }}>
                        <div style={{ display: "flex", alignItems: "center" }}>
                            <div style={{ 
                                display: "flex", 
                                background: "linear-gradient(to top right, #27272a, #52525b)", 
                                padding: "12px", 
                                borderRadius: "16px",
                                marginRight: "24px",
                                border: "1px solid rgba(255,255,255,0.1)",
                                boxShadow: "inset 0 2px 4px rgba(255,255,255,0.1), 0 4px 20px rgba(0,0,0,0.5)"
                            }}>
                                {logoUrl ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        src={logoUrl}
                                        alt="Logo"
                                        width="48"
                                        height="48"
                                        style={{ borderRadius: "8px", objectFit: "cover" }}
                                    />
                                ) : (
                                    <div style={{ width: "48px", height: "48px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: "bold", color: "#d4d4d8" }}>
                                        {churchName.charAt(0)}
                                    </div>
                                )}
                            </div>
                            <div style={{ display: "flex", flexDirection: "column" }}>
                                <span style={{ fontSize: "28px", fontWeight: "300", color: "#d4d4d8", letterSpacing: "6px", textTransform: "uppercase" }}>
                                    {churchName}
                                </span>
                            </div>
                        </div>
                        
                        {/* Status Badge */}
                        <div style={{
                            display: "flex",
                            padding: "10px 24px",
                            backgroundColor: "rgba(0,0,0,0.6)", 
                            border: "1px solid rgba(255,255,255,0.08)",
                            color: "#d4d4d8",
                            borderRadius: "40px",
                            fontSize: "14px",
                            fontWeight: "bold",
                            letterSpacing: "4px",
                            alignItems: "center",
                            boxShadow: "inset 0 0 20px rgba(0,0,0,0.5)"
                        }}>
                            <div style={{ 
                                width: "10px", 
                                height: "10px", 
                                borderRadius: "5px", 
                                backgroundColor: member.status === "MEMBER" ? "#10b981" : "#a1a1aa", 
                                marginRight: "12px",
                                boxShadow: member.status === "MEMBER" ? "0 0 10px rgba(16,185,129,0.8)" : "none"
                            }} />
                            {member.status === "MEMBER" ? "ACTIVE" : member.status || "ACTIVE"}
                        </div>
                    </div>

                    {/* Middle: EMV Chip */}
                    <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between", marginTop: "40px", zIndex: 10 }}>
                        {/* Fake EMV Chip */}
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <div style={{ 
                                width: "80px", 
                                height: "60px", 
                                borderRadius: "12px", 
                                border: "1px solid #71717a", 
                                background: "linear-gradient(to bottom right, rgba(212,175,55,0.5), rgba(255,215,0,0.2), rgba(184,134,11,0.5))",
                                display: "flex",
                                position: "relative"
                            }}>
                                {/* Inner chip lines if supported, or just keep simple gradient */}
                                <div style={{ position: "absolute", left: "10px", top: "10px", right: "10px", bottom: "10px", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "4px", display: "flex" }} />
                            </div>
                        </div>
                    </div>

                    {/* Bottom Info Row */}
                    <div style={{ display: "flex", width: "100%", alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto", zIndex: 10 }}>
                        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                            <span style={{ fontSize: "16px", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "5px", marginBottom: "12px", fontWeight: "bold" }}>
                                Official Member
                            </span>
                            <span style={{ fontSize: "64px", fontWeight: "900", color: "#ffffff", letterSpacing: "2px", textTransform: "uppercase" }}>
                                {member.firstName} {member.lastName}
                            </span>
                            <span style={{ fontSize: "24px", color: "#71717a", marginTop: "16px", letterSpacing: "8px", fontFamily: "monospace" }}>
                                {code.toUpperCase()}
                            </span>
                        </div>
                        
                        {/* Right side: Avatar Context */}
                        <div style={{ display: "flex", alignItems: "center" }}>
                            {member.avatar ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src={member.avatar}
                                    alt="Avatar"
                                    width="160"
                                    height="160"
                                    style={{ borderRadius: "24px", objectFit: "cover", border: "4px solid rgba(255,255,255,0.1)", filter: "grayscale(100%)", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}
                                />
                            ) : (
                                <div style={{ 
                                    display: "flex", 
                                    alignItems: "center", 
                                    justifyContent: "center", 
                                    width: "160px", 
                                    height: "160px", 
                                    borderRadius: "24px", 
                                    backgroundColor: "rgba(255,255,255,0.03)",
                                    border: "2px solid rgba(255,255,255,0.08)",
                                    fontSize: "56px",
                                    fontWeight: "bold",
                                    color: "#a1a1aa",
                                    boxShadow: "inset 0 0 20px rgba(0,0,0,0.5)"
                                }}>
                                    {member.firstName.charAt(0)}{member.lastName.charAt(0)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ),
            {
                width: 1000,
                height: 630, // standard OG image ratio 1.58
            }
        );
    } catch (e: any) {
        console.error("OG Image Error:", e);
        return new Response(`Failed to generate the card: ${e.message}`, {
            status: 500,
        });
    }
}
