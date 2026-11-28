import { redirect } from "next/navigation";
import { getUserId } from "@/lib/session";
import LoginForm from "./login-form";

export default async function LoginPage() {
  if (await getUserId()) redirect("/catatan");

  return <LoginForm />;
}
