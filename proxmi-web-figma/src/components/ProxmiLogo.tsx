interface Props {
  size?: number;
  dark?: boolean;
}

export default function ProxmiLogo({ size = 40, dark = false }: Props) {
  return (
    <div className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <rect width="40" height="40" rx="10" fill="#16A34A" />
        <path d="M20 8C14 8 9 13 9 20C9 23 10.5 25.5 12.5 27L16 23C14.8 21.8 14 20.5 14 19C14 15.7 16.7 13 20 13C23.3 13 26 15.7 26 19C26 20.5 25.2 21.8 24 23L27.5 27C29.5 25.5 31 23 31 20C31 13 26 8 20 8Z" fill="white"/>
        <circle cx="20" cy="27" r="4" fill="white" opacity="0.9"/>
        <path d="M18 27L20 23L22 27" fill="#16A34A"/>
      </svg>
      <span
        className="font-bold tracking-tight"
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: size * 0.6,
          color: dark ? "white" : "#111827",
        }}
      >
        Proxmi
      </span>
    </div>
  );
}
