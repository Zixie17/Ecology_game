import React from 'react';

export interface IconProps {
  className?: string;
  size?: number;
}

const baseSvgProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  className,
});

export const EcoLogoMark: React.FC<IconProps> = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="ecoLogoGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#10b981" />
        <stop offset="60%" stopColor="#059669" />
        <stop offset="100%" stopColor="#0d9488" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#ecoLogoGrad)" />
    <rect
      x="3"
      y="3"
      width="42"
      height="42"
      rx="13"
      stroke="rgba(255,255,255,0.28)"
      strokeWidth="1.5"
    />
    <path
      d="M34.5 14.5C23.5 14.5 15 20.8 15 30.8c0 2.1.5 4 1.3 5.5 2-4.6 6.4-8.2 12.7-11-4.5 3.4-7.5 7-9.1 10.9 1.6.4 3.4.6 5.3.6 8.8 0 14.3-6 14.3-16 0-2.5-.5-4.8-1.3-6.3-.9 0-2.2 0-3.7 0Z"
      fill="#ffffff"
    />
    <circle cx="15" cy="14" r="2.2" fill="#fde68a" />
  </svg>
);

export const IconPlay: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <polygon points="7 4 20 12 7 20 7 4" fill="currentColor" stroke="currentColor" />
  </svg>
);

export const IconTrophy: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </svg>
);

export const IconHelp: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M9.2 9.2a2.9 2.9 0 0 1 5.5 1.1c0 1.8-2.7 2.2-2.7 3.7" strokeWidth="2.1" />
    <circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

export const IconVolumeOn: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.14" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 5.5a9.2 9.2 0 0 1 0 13" />
  </svg>
);

export const IconVolumeOff: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="22" y1="9" x2="16" y2="15" />
    <line x1="16" y1="9" x2="22" y2="15" />
  </svg>
);

export const IconFullscreenEnter: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
    <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
    <path d="M3 16v3a2 2 0 0 0 2 2h3" />
    <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
  </svg>
);

export const IconFullscreenExit: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M8 3v3a2 2 0 0 1-2 2H3" />
    <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
    <path d="M3 16h3a2 2 0 0 1 2 2v3" />
    <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
  </svg>
);

export const IconUser: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </svg>
);

export const IconUsers: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 19.5a6.5 6.5 0 0 1 13 0" />
    <path d="M16 5.2a3.3 3.3 0 0 1 0 6.2" />
    <path d="M18.5 14.5a5.2 5.2 0 0 1 3.5 5" />
  </svg>
);

export const IconArrowLeft: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M19 12H5" />
    <path d="M12 19l-7-7 7-7" />
  </svg>
);

export const IconPause: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="6" y="4" width="4" height="16" rx="1.2" fill="currentColor" />
    <rect x="14" y="4" width="4" height="16" rx="1.2" fill="currentColor" />
  </svg>
);

export const IconStar: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <polygon
      points="12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7 12 2.8"
      fill="currentColor"
      fillOpacity="0.2"
    />
  </svg>
);

export const IconClock: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15.5 14" />
  </svg>
);

export const IconHeart: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path
      d="M19.5 12.6 12 20l-7.5-7.4a4.9 4.9 0 0 1 7-6.9L12 6.2l.5-.5a4.9 4.9 0 0 1 7 6.9Z"
      fill="currentColor"
    />
  </svg>
);

export const IconSparkles: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M12 3l1.7 4.6L18.3 9.3l-4.6 1.7L12 15.6l-1.7-4.6-4.6-1.7 4.6-1.7L12 3Z" />
    <path d="M19 16l.8 2.2 2.2.8-2.2.8L19 22l-.8-2.2-2.2-.8 2.2-.8L19 16Z" />
  </svg>
);

export const IconFlame: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path
      d="M12 2.5c1.5 3.3 5 5.2 5 9.5a5 5 0 1 1-10 0c0-2 .9-3.7 2-5 .3 1.7 1.3 2.5 2.4 2.5-.5-2.3-.3-4.6.6-7Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const IconAlert: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="12" cy="12" r="9.5" />
    <line x1="12" y1="8" x2="12" y2="12.5" />
    <circle cx="12" cy="16" r="0.6" fill="currentColor" />
  </svg>
);

export const IconLock: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="4" y="11" width="16" height="10" rx="2.5" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export const IconRefresh: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
    <polyline points="21 3 21 8 16 8" />
    <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
    <polyline points="3 21 3 16 8 16" />
  </svg>
);

export const IconLeaf: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path
      d="M19 5C10.5 5 5 10 5 17.5c0 1.4.4 2.5 1 3.5 1.8-3.8 5-6.7 9.5-8.5"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M19 5c0 8.5-5 14-12.5 14-.9 0-1.7-.1-2.5-.4" />
  </svg>
);

export const IconEdit: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export const IconSliders: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseSvgProps(size, className)}>
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="2" y1="14" x2="6" y2="14" />
    <line x1="10" y1="8" x2="14" y2="8" />
    <line x1="18" y1="16" x2="22" y2="16" />
  </svg>
);
