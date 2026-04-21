import { redirect } from "next/navigation";

export default function LegacySmsNewPage() {
    redirect("/admin/communications");
}
