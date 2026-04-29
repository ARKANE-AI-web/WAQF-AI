import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { canEditWaqf, canViewWaqf } from "@/lib/rbac";

function toCsv(rows: Array<Record<string, string | number>>) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const escape = (value: string | number) => `"${String(value).replaceAll("\"", "\"\"")}"`;
  return [headers.join(","), ...rows.map((row) => headers.map((h) => escape(row[h] ?? "")).join(","))].join("\n");
}

async function buildPdfBuffer(title: string, lines: string[]) {
  const PDFDocument = (await import("pdfkit")).default;
  return await new Promise<Buffer>((resolve) => {
    const doc = new PDFDocument({ margin: 40 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.fontSize(16).text(title);
    doc.moveDown();
    lines.forEach((line) => doc.fontSize(11).text(line));
    doc.end();
  });
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role) || !canEditWaqf(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format") === "pdf" ? "pdf" : "csv";
  const isGlobalScope = user.role === "SUPER_ADMIN";
  const where = isGlobalScope ? {} : { ownerId: user.id };

  const waqfs = await prisma.waqf.findMany({
    where,
    include: {
      _count: { select: { assets: true, beneficiaries: true } },
      distributions: { select: { amount: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows = waqfs.map((w) => ({
    id: w.id,
    name: w.name,
    assets: w._count.assets,
    beneficiaries: w._count.beneficiaries,
    totalDistributions: w.distributions.reduce((sum, d) => sum + d.amount, 0).toFixed(2),
  }));

  await writeAuditLog({
    action: "EXPORT_REPORT",
    entity: "Report",
    entityId: `waqf-report-${format}`,
    userId: user.id,
    details: `rows=${rows.length};format=${format}`,
  });

  if (format === "pdf") {
    const pdf = await buildPdfBuffer(
      "Digital Waqf - Report",
      rows.map((r) => `${r.name} | assets: ${r.assets} | beneficiaries: ${r.beneficiaries} | distributions: ${r.totalDistributions}`),
    );
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=waqf-report.pdf",
      },
    });
  }

  const csv = toCsv(rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=waqf-report.csv",
    },
  });
}
