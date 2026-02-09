import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import TrialsClient from "./TrialsClient";

export default async function TrialsPage() {
  // 1. Güvenlik Kontrolü
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    redirect('/login');
  }

  // 2. Simülatörü Başlat
  return (
    <main className="min-h-screen bg-background text-white">
      <TrialsClient />
    </main>
  );
}