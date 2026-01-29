import { redirect } from "next/navigation";

export default function DemoPage() {
    // For now, the "Live Demo" effectively just takes you to the app
    // We could add a "Demo User" login logic here later
    redirect("/login");
}
