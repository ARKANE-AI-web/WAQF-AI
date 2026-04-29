import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function POST(req: Request) {
  if (req.headers.get("x-cron-secret") !== process.env.CRON_SECRET) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const waqfs = await prisma.waqf.findMany({ include: { beneficiaries: true, revenues: true } });
  let rows = 0;
  for (const w of waqfs) {
    const total = w.revenues.reduce((a, r) => a + r.amount, 0);
    for (const b of w.beneficiaries) {
      await prisma.distribution.create({ data: { waqfId: w.id, beneficiaryId: b.id, amount: (total * b.sharePercent) / 100, month: new Date().toISOString().slice(0, 7) } });
      rows++;
    }
  }
  return NextResponse.json({ ok: true, rows });
}
