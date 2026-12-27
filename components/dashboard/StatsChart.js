"use client";

export default function StatsChart({ title, subtitle, items = [] }) {
  const maxVal = Math.max(...items.map((item) => Number(item.value) || 0), 1);

  return (
    <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xs dark:border-[#332925] dark:bg-[#1c1614]">
      <div className="mb-4">
        <h3 className="font-display text-lg font-bold text-base-content">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-base-content/70">{subtitle}</p>
        )}
      </div>

      <div className="space-y-3.5">
        {items.map((item) => {
          const val = Number(item.value) || 0;
          const pct = Math.round((val / maxVal) * 100);
          return (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-base-content/85">{item.label}</span>
                <span className="font-bold text-base-content">{val}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-base-200 dark:bg-[#2a211e]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.colorClass || "bg-red-600"
                  }`}
                  style={{ width: `${val === 0 ? 0 : Math.max(pct, 6)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
