export default function ReportsLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-10 w-52 rounded-lg bg-zinc-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="h-28 rounded-2xl bg-zinc-200" />
        <div className="h-28 rounded-2xl bg-zinc-200" />
        <div className="h-28 rounded-2xl bg-zinc-200" />
        <div className="h-28 rounded-2xl bg-zinc-200" />
      </div>
      <div className="h-80 rounded-2xl bg-zinc-200" />
    </div>
  );
}
