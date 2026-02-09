import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import ObservatoryClient from "./ObservatoryClient";

export default async function ObservatoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    redirect('/login');
  }

  return (
    <main className="min-h-screen bg-[#050505]">
      <ObservatoryClient />
    </main>
  );
}