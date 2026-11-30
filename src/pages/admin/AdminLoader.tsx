export default function AdminLoader({
  message = "Fetching data from database...",
  subtext = "Please wait while we synchronize live records",
}: {
  message?: string;
  subtext?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[380px] w-full py-16">
      <div className="relative flex items-center justify-center">
        {/* Animated spinner ring */}
        <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin shadow-sm" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-indigo-600 animate-pulse" />
        </div>
      </div>
      <p className="mt-4 text-sm font-bold text-neutral-800 tracking-tight">{message}</p>
      <p className="text-xs text-neutral-500 mt-0.5">{subtext}</p>
    </div>
  );
}
