export type DistributionRequestStatus = "PENDING" | "IN_REVIEW" | "APPROVED" | "REJECTED";

export const distributionStatusLabelMap: Record<DistributionRequestStatus, string> = {
  PENDING: "بانتظار المراجعة",
  IN_REVIEW: "قيد المراجعة",
  APPROVED: "معتمد",
  REJECTED: "مرفوض",
};

export const distributionStatusClassMap: Record<DistributionRequestStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  IN_REVIEW: "bg-blue-100 text-blue-800",
  APPROVED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-700",
};
