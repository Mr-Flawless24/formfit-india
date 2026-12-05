export function BrandLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
    >
      <defs>
        <linearGradient id="ff-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3730A3" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#ff-bg)" />
      {/* Precision crop frame corners */}
      <path
        d="M14 23V16a2 2 0 0 1 2-2h7M41 14h7a2 2 0 0 1 2 2v7M50 41v7a2 2 0 0 1-2 2h-7M23 50h-7a2 2 0 0 1-2-2v-7"
        stroke="#FAF7F2"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Portrait silhouette inside crop frame */}
      <circle cx="32" cy="27" r="6.5" fill="#FAF7F2" />
      <path
        d="M21.5 43c2.2-5.4 6-8 10.5-8s8.3 2.6 10.5 8"
        stroke="#FAF7F2"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Verified KB badge dot */}
      <circle cx="49" cy="15" r="6.5" fill="#C2410C" stroke="#FAF7F2" strokeWidth="2" />
    </svg>
  );
}
