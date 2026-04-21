import { redirect } from "next/navigation";

export default function LegacyPeopleNewPage() {
    redirect("/admin/people/new");
}
