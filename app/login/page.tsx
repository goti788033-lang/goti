import { AuthForm } from "../auth-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ role?: string; next?: string }> }) {
  const params = await searchParams;
  const role = params.role === "admin" ? "admin" : params.role === "driver" ? "driver" : "customer";
  return <AuthForm mode="login" role={role} next={params.next} />;
}
