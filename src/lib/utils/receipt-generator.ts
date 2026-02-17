
"use client";

import { jsPDF } from "jspdf";
import { format } from "date-fns";

export interface ReceiptData {
    id: string;
    amount: number;
    type: string;
    date: Date;
    description: string;
    member: {
        firstName: string;
        lastName: string;
        email: string;
    } | null;
    tenant: {
        name: string;
        logo: string | null;
    };
}

export const generateReceipt = (data: ReceiptData) => {
    const doc = new jsPDF();
    const primaryColor = "#4f46e5"; // indigo-600
    const secondaryColor = "#64748b"; // slate-500

    // 1. Header & Branding
    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 40, "F");

    doc.setTextColor("#ffffff");
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text(data.tenant.name.toUpperCase(), 20, 25);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Official Payment Receipt", 20, 32);

    // 2. Receipt Info (Right Align)
    doc.setTextColor("#ffffff");
    doc.setFontSize(10);
    doc.text(`Receipt #: ${data.id.substring(0, 8).toUpperCase()}`, 190, 20, { align: "right" });
    doc.text(`Date: ${format(new Date(data.date), "dd MMM yyyy")}`, 190, 26, { align: "right" });

    // 3. Billing Section
    doc.setTextColor("#000000");
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("RECEIVED FROM:", 20, 60);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor);
    if (data.member) {
        doc.text(`${data.member.firstName} ${data.member.lastName}`, 20, 68);
        doc.text(data.member.email || "N/A", 20, 74);
    } else {
        doc.text("Anonymous Donor", 20, 68);
    }

    // 4. Payment Details Table Header
    doc.setDrawColor("#e2e8f0");
    doc.setLineWidth(0.5);
    doc.line(20, 90, 190, 90);

    doc.setTextColor("#000000");
    doc.setFont("helvetica", "bold");
    doc.text("Description", 25, 100);
    doc.text("Category", 100, 100);
    doc.text("Amount", 170, 100, { align: "right" });

    doc.line(20, 105, 190, 105);

    // 5. Payment Details Row
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor);
    doc.text(data.description || data.type, 25, 115);
    doc.text(data.type, 100, 115);

    doc.setTextColor("#000000");
    doc.setFont("helvetica", "bold");
    doc.text(`$${data.amount.toLocaleString()}`, 170, 115, { align: "right" });

    // 6. Total Section
    doc.setFillColor("#f8fafc");
    doc.rect(120, 130, 70, 20, "F");
    doc.text("TOTAL PAID", 125, 142);
    doc.setFontSize(16);
    doc.text(`$${data.amount.toLocaleString()}`, 185, 143, { align: "right" });

    // 7. Footer
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(secondaryColor);
    const footerText = "Thank you for your generous contribution. May God bless you!";
    doc.text(footerText, 105, 180, { align: "center" });

    doc.setDrawColor(primaryColor);
    doc.setLineWidth(1);
    doc.line(80, 185, 130, 185);

    // Save PDF
    doc.save(`Receipt-${data.id.substring(0, 8)}.pdf`);
};
