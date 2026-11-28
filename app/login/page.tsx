import { headers } from "next/headers";
import { googleOAuthConfigured } from "@/auth";
import LoginForm from "./login-form";

export default async function LoginPage() {
  await headers();
  return <LoginForm googleEnabled={googleOAuthConfigured} />;
}
