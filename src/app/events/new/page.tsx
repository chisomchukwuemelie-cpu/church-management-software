import { redirect } from "next/navigation";

export default function LegacyEventsNewPage() {
    redirect("/admin/calendar");
}
