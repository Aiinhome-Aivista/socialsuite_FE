interface SiteLogoProps {
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function SiteLogo({ showText = true, size = "md" }: SiteLogoProps) {
  const boxSize =
    size === "sm" ? "w-8 h-8 rounded-lg" : size === "lg" ? "w-14 h-14 rounded-2xl" : "w-9 h-9 rounded-xl";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/logo-icon.jpg"
        alt="SocialSuite"
        className={`${boxSize} shrink-0 object-cover shadow-sm`}
      />
      {showText && (
        <span className={`${textSize} font-extrabold tracking-tight text-[#0A1647]`}>
          Social<span className="text-[#8B2CF5]">Suite</span>
        </span>
      )}
    </div>
  );
}
