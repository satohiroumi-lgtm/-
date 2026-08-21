import type { CharacterTheme } from "../data/types";

interface Props {
  emoji: string;
  theme: CharacterTheme;
  size?: number;
  className?: string;
  animated?: boolean;
}

export default function CharacterAvatar({ emoji, theme, size = 160, className = "", animated = true }: Props) {
  const gradientId = `grad-${theme.from.replace("#", "")}-${theme.to.replace("#", "")}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${animated ? "animate-[float_3.5s_ease-in-out_infinite]" : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 200 200" width={size} height={size} className="drop-shadow-xl">
        <defs>
          <radialGradient id={gradientId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor={theme.to} />
            <stop offset="100%" stopColor={theme.from} />
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="92" fill={`url(#${gradientId})`} />
        <circle cx="100" cy="100" r="92" fill="none" stroke={theme.accent} strokeWidth="4" opacity="0.6" />
        <circle cx="60" cy="55" r="14" fill={theme.accent} opacity="0.35" />
        <circle cx="150" cy="140" r="20" fill={theme.accent} opacity="0.2" />
      </svg>
      <span className="absolute text-[64px] leading-none select-none" style={{ fontSize: size * 0.42 }}>
        {emoji}
      </span>
    </div>
  );
}
