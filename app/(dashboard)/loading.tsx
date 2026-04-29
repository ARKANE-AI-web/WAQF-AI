export default function DashboardLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-48 rounded-lg bg-zinc-200" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-28 rounded-2xl bg-zinc-200" />
        <div className="h-28 rounded-2xl bg-zinc-200" />
        <div className="h-28 rounded-2xl bg-zinc-200" />
      </div>
      <div className="h-64 rounded-2xl bg-zinc-200" />
    </div>
  );
}
