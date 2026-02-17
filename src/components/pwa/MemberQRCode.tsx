"use client";

import { QRCodeSVG } from "qrcode.react";

export default function MemberQRCode({ memberId, size = 160 }: { memberId: string, size?: number }) {
    return (
        <QRCodeSVG
            value={memberId}
            size={size}
            level="H"
            fgColor="#1e1b4b"
            includeMargin={false}
        />
    );
}
