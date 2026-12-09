export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-9 w-56 rounded-full bg-[#E9E7E1]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0]" />
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-[#E9E7E1] bg-white" />
    </div>
  );
}
