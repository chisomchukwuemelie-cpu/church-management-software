import { getServiceReportById } from "@/app/actions/reports";
import { getTenantSettings } from "@/app/actions/core";
import { notFound } from "next/navigation";
import PrintReportView from "./PrintReportView";

export default async function PrintServiceReportPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const [report, settings] = await Promise.all([
        getServiceReportById(id),
        getTenantSettings()
    ]);

    if (!report) return notFound();

    return <PrintReportView report={report} currency={settings?.currency || "USD"} />;
}
