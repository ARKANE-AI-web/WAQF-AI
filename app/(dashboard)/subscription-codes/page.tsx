import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import SubscriptionCodesManager from "@/components/subscriptions/SubscriptionCodesManager";
import { authOptions } from "@/lib/auth";

export default async function SubscriptionCodesPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role;
  if (role !== "SUPER_ADMIN") redirect("/dashboard");

  return <SubscriptionCodesManager />;
}
