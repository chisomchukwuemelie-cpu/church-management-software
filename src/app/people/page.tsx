import { redirect } from "next/navigation";

export default function LegacyPeoplePage() {
    redirect("/admin/people");
}
