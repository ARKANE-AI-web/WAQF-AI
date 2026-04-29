import type { AuditAction } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type WriteAuditLogInput = {
  action: AuditAction;
  entity: string;
  entityId: string;
  userId?: string;
  waqfId?: string;
  details?: string;
};

export async function writeAuditLog(input: WriteAuditLogInput) {
  await prisma.auditLog.create({
    data: {
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      userId: input.userId,
      waqfId: input.waqfId,
      details: input.details,
    },
  });
}
