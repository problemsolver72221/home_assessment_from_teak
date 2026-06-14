interface Props {
  rows?: number;
}

export default function SkeletonList({ rows = 3 }: Props) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-lg border border-gray-200 p-5 h-24 animate-pulse"
        />
      ))}
    </div>
  );
}
