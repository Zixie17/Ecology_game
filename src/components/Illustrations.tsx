import React from 'react';
import type { GameId } from '../types';

export const HeroEcoIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 320 240"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="heroOrb" x1="40" y1="20" x2="280" y2="220" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
      </linearGradient>
      <linearGradient id="heroSun" x1="220" y1="24" x2="270" y2="74" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
      <linearGradient id="heroHill" x1="60" y1="130" x2="260" y2="210" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6ee7b7" />
        <stop offset="100%" stopColor="#14b8a6" />
      </linearGradient>
    </defs>

    {/* Soft orbital rings */}
    <circle cx="165" cy="120" r="96" fill="url(#heroOrb)" />
    <circle
      cx="165"
      cy="120"
      r="112"
      stroke="rgba(255,255,255,0.22)"
      strokeWidth="1.5"
      strokeDasharray="6 8"
    />

    {/* Warm sun */}
    <circle cx="246" cy="52" r="24" fill="url(#heroSun)" />
    <circle cx="246" cy="52" r="32" stroke="rgba(253,230,138,0.4)" strokeWidth="2" />

    {/* Floating clouds / bubbles */}
    <rect x="44" y="48" width="54" height="20" rx="10" fill="rgba(255,255,255,0.22)" />
    <circle cx="278" cy="128" r="7" fill="rgba(255,255,255,0.35)" />
    <circle cx="62" cy="112" r="5" fill="rgba(253,230,138,0.7)" />

    {/* Wind turbine */}
    <line x1="112" y1="86" x2="112" y2="165" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
    <circle cx="112" cy="86" r="5" fill="#ffffff" />
    <path d="M112 86L96 60c4-3 10-1 16 26Z" fill="rgba(255,255,255,0.92)" />
    <path d="M112 86l31-4c1 5-4 10-31 4Z" fill="rgba(255,255,255,0.86)" />
    <path d="M112 86l-18 26c-4-3-3-10 18-26Z" fill="rgba(255,255,255,0.8)" />

    {/* Green hills */}
    <path d="M58 178c28-36 74-46 116-30 34 12 66 4 90-14 8 22 1 48-20 62-46 28-126 28-168 0-9-6-15-12-18-18Z" fill="url(#heroHill)" />

    {/* Central eco-badge / recycling leaf */}
    <g transform="translate(152, 92)">
      <rect x="0" y="0" width="72" height="72" rx="22" fill="#ffffff" />
      <rect x="4" y="4" width="64" height="64" rx="18" fill="#ecfdf5" />
      <path
        d="M50 20C34 20 22 29 22 42c0 2.6.6 5 1.7 7.1 2.7-6 8.3-10.6 16.5-14.2-6 4.4-9.8 9.2-11.9 14.3 2.1.5 4.4.8 6.8.8 11.4 0 18.6-7.7 18.6-20.5 0-3.2-.6-6.2-1.7-8.2-.7-.1-1.3-.3-2-.3Z"
        fill="#059669"
      />
      <circle cx="24" cy="22" r="4" fill="#f59e0b" />
    </g>

    {/* Trophy pill */}
    <g transform="translate(188, 152)">
      <rect x="0" y="0" width="66" height="30" rx="15" fill="#ffffff" />
      <circle cx="16" cy="15" r="8" fill="#fef3c7" />
      <path
        d="M16 11v5m-3-4h6c0 2.2-1.3 3.5-3 3.5S13 14.2 13 12Z"
        stroke="#d97706"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="29" y="10" width="26" height="4" rx="2" fill="#059669" />
      <rect x="29" y="17" width="18" height="3" rx="1.5" fill="#99f6e4" />
    </g>
  </svg>
);

export const GameCoverIllustration: React.FC<{ game: GameId; className?: string }> = ({
  game,
  className = '',
}) => {
  switch (game) {
    case 'sorting':
      return (
        <svg viewBox="0 0 112 88" fill="none" aria-hidden="true" className={className}>
          <rect x="8" y="6" width="96" height="76" rx="20" fill="#ecfdf5" />
          <circle cx="26" cy="24" r="10" fill="#a7f3d0" />
          <circle cx="88" cy="64" r="12" fill="#ccfbf1" />
          {/* Bin body */}
          <rect x="34" y="34" width="44" height="38" rx="8" fill="#059669" />
          <rect x="30" y="26" width="52" height="10" rx="5" fill="#047857" />
          <rect x="47" y="20" width="18" height="6" rx="3" fill="#047857" />
          {/* Bottle dropping */}
          <g transform="translate(49, 8) rotate(-14)">
            <rect x="0" y="4" width="10" height="14" rx="3.5" fill="#34d399" stroke="#ffffff" strokeWidth="1.8" />
            <rect x="2.5" y="0" width="5" height="4" rx="1.5" fill="#0d9488" />
          </g>
          {/* Recycling leaf emblem on bin */}
          <path
            d="M62 47c-5.5 0-9.5 3.8-9.5 9.2 0 1.2.3 2.3.8 3.2 1.2-2.6 3.5-4.7 6.9-6.3-2.4 1.9-4 3.9-4.9 6.2.9.2 1.8.3 2.8.3 5 0 8.1-3.3 8.1-8.8 0-1.4-.3-2.6-.7-3.5-.5-.1-2.1-.3-3.5-.3Z"
            fill="#ffffff"
          />
        </svg>
      );

    case 'memory':
      return (
        <svg viewBox="0 0 112 88" fill="none" aria-hidden="true" className={className}>
          <rect x="8" y="6" width="96" height="76" rx="20" fill="#ecfeff" />
          <circle cx="86" cy="22" r="10" fill="#a5f3fc" />
          {/* Back card */}
          <g transform="translate(22, 18) rotate(-8)">
            <rect x="0" y="0" width="38" height="48" rx="10" fill="#0891b2" />
            <rect x="5" y="5" width="28" height="38" rx="6" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" />
            <path d="M19 18l3 6-3 6-3-6 3-6Z" fill="#ffffff" />
          </g>
          {/* Front card */}
          <g transform="translate(50, 20) rotate(7)">
            <rect x="0" y="0" width="40" height="50" rx="10" fill="#ffffff" stroke="#0891b2" strokeWidth="2.5" />
            <circle cx="20" cy="24" r="11" fill="#cffafe" />
            <path
              d="M25 18c-5 0-8.5 3.4-8.5 8.2 0 1.1.3 2 .7 2.8 1-2.3 3.1-4.1 6-5.5-2.1 1.6-3.5 3.4-4.2 5.4.8.2 1.6.3 2.5.3 4.4 0 7.1-3 7.1-7.9 0-1.2-.2-2.2-.6-3-.6-.1-1.8-.3-3-.3Z"
              fill="#0891b2"
            />
          </g>
        </svg>
      );

    case 'quiz':
      return (
        <svg viewBox="0 0 112 88" fill="none" aria-hidden="true" className={className}>
          <rect x="8" y="6" width="96" height="76" rx="20" fill="#fffbeb" />
          <circle cx="26" cy="64" r="10" fill="#fde68a" />
          {/* Rays */}
          <line x1="56" y1="12" x2="56" y2="18" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          <line x1="30" y1="22" x2="35" y2="27" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          <line x1="82" y1="22" x2="77" y2="27" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          {/* Lightbulb */}
          <path
            d="M56 22c-10 0-17 7-17 16 0 5.5 2.7 10 6.5 13 1.7 1.4 2.5 3 2.8 5h15.4c.3-2 1.1-3.6 2.8-5 3.8-3 6.5-7.5 6.5-13 0-9-7-16-17-16Z"
            fill="#fbbf24"
          />
          <rect x="47" y="59" width="18" height="5" rx="2.5" fill="#d97706" />
          <rect x="49" y="66" width="14" height="5" rx="2.5" fill="#b45309" />
          {/* Lightning inside bulb */}
          <path d="M58 29l-7 10h6l-2 9 8-11h-6l1-8Z" fill="#ffffff" />
        </svg>
      );

    case 'catcher':
      return (
        <svg viewBox="0 0 112 88" fill="none" aria-hidden="true" className={className}>
          <rect x="8" y="6" width="96" height="76" rx="20" fill="#f7fee7" />
          <circle cx="84" cy="24" r="11" fill="#d9f99d" />
          {/* Falling water drop & leaf */}
          <path
            d="M42 15s-6 7.2-6 11a6 6 0 0 0 12 0c0-3.8-6-11-6-11Z"
            fill="#0d9488"
          />
          <path
            d="M72 18c-5 0-8.5 3.2-8.5 7.6 0 1 .2 1.8.6 2.6 1-2.1 2.9-3.8 5.6-5.1-1.9 1.5-3.2 3.2-3.9 5 .7.2 1.5.3 2.3.3 4.1 0 6.6-2.7 6.6-7.2 0-1.1-.2-2-.6-2.8-.6-.1-1.3-.4-2.1-.4Z"
            fill="#65a30d"
          />
          {/* Basket */}
          <path d="M31 46h50l-6 23a6 6 0 0 1-5.8 4.5H42.8A6 6 0 0 1 37 69L31 46Z" fill="#65a30d" />
          <rect x="27" y="40" width="58" height="8" rx="4" fill="#4d7c0f" />
          <line x1="44" y1="51" x2="46" y2="66" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="56" y1="51" x2="56" y2="66" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="68" y1="51" x2="66" y2="66" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
};

export const EmptyLeaderboardIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg viewBox="0 0 180 120" fill="none" aria-hidden="true" className={className}>
    <circle cx="90" cy="60" r="52" fill="#ecfdf5" />
    {/* Podium */}
    <rect x="34" y="72" width="32" height="28" rx="6" fill="#a7f3d0" />
    <rect x="74" y="54" width="32" height="46" rx="6" fill="#10b981" />
    <rect x="114" y="78" width="32" height="22" rx="6" fill="#99f6e4" />
    {/* Trophy */}
    <path d="M82 26h16v9a8 8 0 0 1-16 0v-9Z" fill="#fbbf24" />
    <path d="M82 29h-3a3 3 0 0 0 0 6h3M98 29h3a3 3 0 0 1 0 6h-3" stroke="#f59e0b" strokeWidth="2" />
    <rect x="87" y="43" width="6" height="6" fill="#d97706" />
    <rect x="82" y="48" width="16" height="4" rx="2" fill="#d97706" />
    {/* Sparkles */}
    <circle cx="52" cy="40" r="3" fill="#34d399" />
    <circle cx="132" cy="44" r="3.5" fill="#fbbf24" />
  </svg>
);

export const NotFoundIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 130" fill="none" aria-hidden="true" className={className}>
    <circle cx="90" cy="65" r="54" fill="#ecfdf5" />
    <circle cx="90" cy="65" r="36" fill="#ffffff" stroke="#10b981" strokeWidth="3" />
    <circle cx="90" cy="65" r="28" fill="#f0fdfa" />
    {/* Compass needle */}
    <polygon points="90,42 98,65 90,60 82,65" fill="#059669" />
    <polygon points="90,88 98,65 90,70 82,65" fill="#fb7185" />
    <circle cx="90" cy="65" r="4" fill="#0f241d" />
    {/* Floating leaf */}
    <path
      d="M138 28c-8 0-13 5.2-13 12 0 1.6.4 3 1 4.2 1.6-3.4 4.6-6.2 9.2-8.2-3.2 2.4-5.4 5-6.6 8 1.2.3 2.5.4 3.8.4 6.5 0 10.6-4.4 10.6-11.5 0-1.8-.4-3.4-1-4.5-.8-.2-2.4-.4-4-.4Z"
      fill="#34d399"
    />
  </svg>
);
