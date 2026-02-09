import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import ScriptoriumClient from "./ScriptoriumClient";

export default async function ScriptoriumPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    redirect('/login');
  }

  return <ScriptoriumClient />;
}