import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hitRateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().trim().min(7).max(20),
  role: z.nativeEnum(UserRole).optional(),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = hitRateLimit(`register:${ip}`, 10, 60_000);
  if (rl.limited) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (exists) return NextResponse.json({ error: "Email already exists" }, { status: 409 });
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: normalizedEmail,
      phone: parsed.data.phone.trim(),
      password: await bcrypt.hash(parsed.data.password, 10),
      role: parsed.data.role ?? UserRole.NAZER,
    },
  });
  return NextResponse.json(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    { status: 201 },
  );
}
