import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const text = String(body?.description ?? "");
  return NextResponse.json({ suggestion: `اقتراح ذكي: يمكن زيادة العائد عبر تنويع الأصول الوقفية وتحسين إدارة الصيانة.\nالوصف المدخل: ${text}` });
}
