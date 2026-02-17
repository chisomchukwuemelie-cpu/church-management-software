
"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
    useEffect(() => {
        if ("serviceWorker" in navigator && window.location.protocol === "https:") {
            // Only register in production/HTTPS or localhost (which is treated as secure)
            // Note: localhost is secure context, so this check works.
            navigator.serviceWorker
                .register("/sw.js")
                .then((registration) => {
                    console.log("SW Registered:", registration.scope);
                })
                .catch((error) => {
                    console.error("SW Registration failed:", error);
                });
        } else if ("serviceWorker" in navigator && window.location.hostname === "localhost") {
            // Explicit fallback for localhost if protocol check felt improper
            navigator.serviceWorker
                .register("/sw.js")
                .then((registration) => {
                    console.log("SW Registered (Localhost):", registration.scope);
                })
                .catch((error) => {
                    console.error("SW Registration failed:", error);
                });
        }
    }, []);

    return null;
}
