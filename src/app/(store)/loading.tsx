export default function StoreLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-8">
        <div className="h-10 w-64 rounded-full bg-[#E9E7E1]" />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="aspect-[4/5] rounded-2xl border border-[#E9E7E1] bg-white"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
