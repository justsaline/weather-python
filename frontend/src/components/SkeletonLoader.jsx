export default function SkeletonLoader({ rows = 3 }) {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 bg-gray-200 dark:bg-white/5 rounded-xl" style={{ opacity: 1 - i * 0.2 }} />
      ))}
    </div>
  );
}
