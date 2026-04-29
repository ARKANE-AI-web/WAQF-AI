export default function WaqfsLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-40 rounded-lg bg-zinc-200" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="h-40 rounded-2xl bg-zinc-200" />
        <div className="h-40 rounded-2xl bg-zinc-200" />
        <div className="h-40 rounded-2xl bg-zinc-200" />
      </div>
    </div>
  );
}
