"use client";

import Barcode from "react-barcode";

export default function MemberBarcode({ memberId, width = 1.5, height = 40 }: { memberId: string, width?: number, height?: number }) {
    return (
        <div className="bg-white p-1 rounded-lg inline-block overflow-hidden">
            <Barcode
                value={memberId}
                width={width}
                height={height}
                displayValue={false}
                margin={0}
                background="transparent"
            />
        </div>
    );
}
