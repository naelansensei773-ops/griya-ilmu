export default function SidebarSkeleton() {
  return (
    <aside className="hidden lg:block w-64 shrink-0 glass-strong border-r border-slate-200/60">
      <div className="p-6 border-b border-slate-200/60">
        <div className="flex items-center gap-2.5 animate-pulse">
          <div className="w-9 h-9 rounded-xl bg-slate-100" />
          <div className="space-y-1.5">
            <div className="h-3 w-20 bg-slate-100 rounded" />
            <div className="h-2 w-12 bg-slate-100/60 rounded" />
          </div>
        </div>
      </div>
      <div className="p-4 space-y-1">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-10 bg-slate-100/60 rounded-xl animate-pulse"
            style={{ animationDelay: `${i * 50}ms` }}
          />
        ))}
      </div>
    </aside>
  );
}