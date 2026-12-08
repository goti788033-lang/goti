import { AuthForm } from "../auth-form";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const params = await searchParams;
  const role = params.role === "driver" ? "driver" : "customer";
  return <AuthForm mode="register" role={role} />;
}
