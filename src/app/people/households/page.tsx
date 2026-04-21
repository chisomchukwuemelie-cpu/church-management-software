import { redirect } from "next/navigation";

export default function LegacyHouseholdsPage() {
    redirect("/admin/people");
}
