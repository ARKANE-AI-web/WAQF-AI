import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { SubscriptionCodeStatus, UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function canManage(role?: UserRole) {
  return role === "SUPER_ADMIN";
}

const schema = z.object({
  status: z.enum(["ACTIVE", "USED", "EXPIRED", "DISABLED"]),
  note: z.string().max(300).optional(),
});

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { role?: UserRole } | undefined;
  if (!canManage(user?.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.subscriptionCode.update({
    where: { id: params.id },
    data: {
      status: parsed.data.status as SubscriptionCodeStatus,
      note: parsed.data.note,
    },
  });
  return NextResponse.json(updated);
}
