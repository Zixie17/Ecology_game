import React from 'react';
import type { WasteCategory } from '../../data/items';

export const BinIcon: React.FC<{ category: WasteCategory; className?: string }> = ({
  category,
  className = '',
}) => {
  switch (category) {
    case 'plastic':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <rect x="13" y="4" width="10" height="4" rx="1.5" fill="#0369a1" />
          <path d="M11 11c0-2 2-3 4-3h6c2 0 4 1 4 3v18a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V11Z" fill="#38bdf8" />
          <rect x="12" y="16" width="12" height="7" rx="1.5" fill="#e0f2fe" />
        </svg>
      );
    case 'paper':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path d="M9 5h13l6 6v20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" fill="#fcd34d" />
          <path d="M22 5v6h6" fill="#d97706" />
          <line x1="11" y1="16" x2="24" y2="16" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
          <line x1="11" y1="21" x2="24" y2="21" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
          <line x1="11" y1="26" x2="19" y2="26" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'glass':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <rect x="14" y="4" width="8" height="4" rx="1.5" fill="#047857" />
          <path d="M15 8h6l3 6v15a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3V14l3-6Z" fill="#34d399" />
          <line x1="15" y1="16" x2="15" y2="26" stroke="#ecfdf5" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'metal':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <rect x="9" y="8" width="18" height="22" rx="4" fill="#94a3b8" />
          <ellipse cx="18" cy="9" rx="9" ry="2.5" fill="#cbd5e1" />
          <line x1="10" y1="15" x2="26" y2="15" stroke="#475569" strokeWidth="1.8" />
          <line x1="10" y1="22" x2="26" y2="22" stroke="#475569" strokeWidth="1.8" />
        </svg>
      );
    case 'organic':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M27 8c-9.5 0-16 5.8-16 14 0 2 .5 3.7 1.3 5 2-4.2 5.6-7.4 11.2-9.8-4 2.9-6.6 6-8 9.6 1.5.4 3.1.6 4.8.6 8 0 12.7-5.4 12.7-14 0-2.1-.4-3.9-1.2-5.1-1-.2-2.8-.3-4.8-.3Z"
            fill="#84cc16"
          />
        </svg>
      );
    case 'hazardous':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path d="M18 5 32 29H4L18 5Z" fill="#fb7185" stroke="#be123c" strokeWidth="2" strokeLinejoin="round" />
          <line x1="18" y1="14" x2="18" y2="21" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="18" cy="25" r="1.5" fill="#ffffff" />
        </svg>
      );
  }
};

export const WasteItemSvg: React.FC<{ itemId: string; className?: string }> = ({
  itemId,
  className = '',
}) => {
  switch (itemId) {
    // ПЛАСТИК
    case 'pet-bottle':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="27" y="6" width="10" height="6" rx="2" fill="#0284c7" />
          <path d="M25 14h14l4 8v28a6 6 0 0 1-6 6H27a6 6 0 0 1-6-6V22l4-8Z" fill="#7dd3fc" stroke="#0369a1" strokeWidth="2.2" />
          <rect x="22" y="28" width="20" height="12" fill="#0ea5e9" />
          <line x1="26" y1="20" x2="26" y2="48" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'shampoo-bottle':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M28 11h12v4H28v-4Z" fill="#0f766e" />
          <rect x="26" y="15" width="12" height="5" rx="1.5" fill="#14b8a6" />
          <rect x="20" y="20" width="24" height="35" rx="9" fill="#5eead4" stroke="#0f766e" strokeWidth="2.2" />
          <circle cx="32" cy="37" r="6" fill="#ffffff" />
          <path d="M32 33c-2 2.2-3 3.7-3 5a3 3 0 0 0 6 0c0-1.3-1-2.8-3-5Z" fill="#0d9488" />
        </svg>
      );
    case 'food-container':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="10" y="22" width="44" height="7" rx="3.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
          <path d="M13 29h38l-4 20a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3l-4-20Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.2" />
          <line x1="22" y1="36" x2="42" y2="36" stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'plastic-cup':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M18 16h28l-5 38a3 3 0 0 1-3 2H26a3 3 0 0 1-3-2l-5-38Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.2" />
          <rect x="15" y="13" width="34" height="5" rx="2.5" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
          <line x1="22" y1="28" x2="42" y2="28" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="24" y1="38" x2="40" y2="38" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'plastic-canister':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="20" y="9" width="8" height="5" rx="1.5" fill="#dc2626" />
          <path d="M16 14h26l8 8v28a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5Z" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2.2" />
          <rect x="33" y="20" width="9" height="12" rx="3" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
        </svg>
      );
    case 'bottle-cap':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="32" cy="38" rx="18" ry="8" fill="#0284c7" />
          <rect x="14" y="22" width="36" height="16" rx="4" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
          <ellipse cx="32" cy="22" rx="18" ry="6" fill="#7dd3fc" stroke="#0369a1" strokeWidth="2" />
          <line x1="20" y1="28" x2="20" y2="36" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" />
          <line x1="28" y1="29" x2="28" y2="37" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="29" x2="36" y2="37" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" />
          <line x1="44" y1="28" x2="44" y2="36" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'plastic-tray':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="10" y="20" width="44" height="24" rx="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.2" />
          <rect x="15" y="25" width="15" height="14" rx="2.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.8" />
          <rect x="34" y="25" width="15" height="14" rx="2.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.8" />
        </svg>
      );

    // БУМАГА
    case 'newspaper':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="10" y="13" width="38" height="38" rx="4" fill="#f8fafc" stroke="#64748b" strokeWidth="2.2" />
          <path d="M48 21h6v25a5 5 0 0 1-5 5H16" stroke="#64748b" strokeWidth="2.2" />
          <rect x="15" y="18" width="28" height="6" rx="1.5" fill="#475569" />
          <rect x="15" y="28" width="12" height="12" rx="1.5" fill="#cbd5e1" />
          <line x1="31" y1="29" x2="43" y2="29" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="31" y1="35" x2="43" y2="35" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="15" y1="45" x2="43" y2="45" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'notebook':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="16" y="10" width="34" height="44" rx="4" fill="#fde68a" stroke="#b45309" strokeWidth="2.2" />
          <rect x="16" y="10" width="7" height="44" rx="2" fill="#d97706" />
          <rect x="27" y="18" width="17" height="10" rx="2" fill="#ffffff" stroke="#d97706" strokeWidth="1.5" />
          <line x1="12" y1="18" x2="18" y2="18" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="28" x2="18" y2="28" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="38" x2="18" y2="38" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="48" x2="18" y2="48" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'magazine':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="14" y="10" width="36" height="44" rx="3.5" fill="#fb923c" stroke="#9a3412" strokeWidth="2.2" />
          <rect x="19" y="15" width="26" height="16" rx="2" fill="#fed7aa" />
          <circle cx="28" cy="23" r="4" fill="#ea580c" />
          <line x1="19" y1="37" x2="45" y2="37" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="19" y1="44" x2="38" y2="44" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'clean-cardboard':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <polygon points="10,22 32,12 54,22 32,32" fill="#fcd34d" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="10,22 32,32 32,52 10,42" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="54,22 32,32 32,52 54,42" fill="#d97706" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="21" y1="17" x2="43" y2="27" stroke="#78350f" strokeWidth="2" />
        </svg>
      );
    case 'paper-bag':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M24 20v-4a8 8 0 0 1 16 0v4" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 20h32l3 32a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3l3-32Z" fill="#fcd34d" stroke="#92400e" strokeWidth="2.2" />
          <path d="M36 32c-4.5 0-8 3-8 7.5 0 1 .3 2 .7 2.8 1-2.2 3-4 6-5.2-2 1.6-3.4 3.3-4.1 5.2.8.2 1.6.3 2.4.3 4.2 0 6.8-2.8 6.8-7.4 0-1.1-.2-2.1-.6-2.9-.7-.1-1.9-.3-3.2-.3Z" fill="#059669" />
        </svg>
      );
    case 'egg-carton':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="9" y="20" width="46" height="24" rx="5" fill="#e7cfa0" stroke="#854d0e" strokeWidth="2.2" />
          <circle cx="20" cy="32" r="5" fill="#d6b47a" stroke="#854d0e" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="5" fill="#d6b47a" stroke="#854d0e" strokeWidth="1.8" />
          <circle cx="44" cy="32" r="5" fill="#d6b47a" stroke="#854d0e" strokeWidth="1.8" />
        </svg>
      );
    case 'office-sheet':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M16 10h22l10 10v34a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2Z" fill="#ffffff" stroke="#64748b" strokeWidth="2.2" />
          <path d="M38 10v10h10" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" strokeLinejoin="round" />
          <line x1="21" y1="28" x2="41" y2="28" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="21" y1="36" x2="41" y2="36" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="21" y1="44" x2="34" y2="44" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    // СТЕКЛО
    case 'glass-jar':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="21" y="9" width="22" height="6" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <rect x="16" y="17" width="32" height="37" rx="8" fill="#a7f3d0" stroke="#047857" strokeWidth="2.2" />
          <line x1="22" y1="24" x2="22" y2="46" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <rect x="25" y="29" width="16" height="12" rx="2" fill="#ecfdf5" />
        </svg>
      );
    case 'glass-bottle':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="28" y="6" width="8" height="4" rx="1.5" fill="#065f46" />
          <path d="M27 10h10v9l6 9v22a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5V28l6-9v-9Z" fill="#34d399" stroke="#065f46" strokeWidth="2.2" />
          <line x1="26" y1="30" x2="26" y2="48" stroke="#ecfdf5" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'glass-vial':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="26" y="8" width="12" height="7" rx="2" fill="#0d9488" />
          <rect x="19" y="18" width="26" height="34" rx="7" fill="#99f6e4" stroke="#0f766e" strokeWidth="2.2" />
          <line x1="24" y1="24" x2="24" y2="44" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'glass-carafe':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M24 10h16l-2 10 8 14v14a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V34l8-14-2-10Z" fill="#cffafe" stroke="#0e7490" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M42 24c7 0 9 7 4 15" stroke="#0e7490" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="24" y1="36" x2="24" y2="47" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'glass-juice-bottle':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="25" y="10" width="14" height="5" rx="2" fill="#f59e0b" />
          <path d="M24 15h16l5 12v22a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V27l5-12Z" fill="#6ee7b7" stroke="#047857" strokeWidth="2.2" />
          <rect x="22" y="32" width="20" height="11" fill="#fef3c7" />
        </svg>
      );

    // МЕТАЛЛ (алюминиевая и консервная — разные картинки!)
    case 'aluminum-can':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M22 14h20l2 5v28l-3 7H23l-3-7V19l2-5Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2.2" />
          <ellipse cx="32" cy="14" rx="10" ry="3" fill="#e2e8f0" stroke="#334155" strokeWidth="1.8" />
          <rect x="20" y="25" width="24" height="14" fill="#ef4444" />
          <line x1="25" y1="19" x2="25" y2="46" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'tin-can':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="14" y="18" width="36" height="34" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="2.2" />
          <ellipse cx="32" cy="18" rx="18" ry="4.5" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
          <line x1="16" y1="27" x2="48" y2="27" stroke="#475569" strokeWidth="2" />
          <line x1="16" y1="35" x2="48" y2="35" stroke="#475569" strokeWidth="2" />
          <line x1="16" y1="43" x2="48" y2="43" stroke="#475569" strokeWidth="2" />
        </svg>
      );
    case 'metal-lid':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <circle cx="32" cy="32" r="19" fill="#cbd5e1" stroke="#334155" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="13" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <path d="M24 27l16-4" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'clean-foil':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="16,24 28,14 46,18 50,36 38,50 18,46"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polyline points="18,26 32,30 46,20" stroke="#f8fafc" strokeWidth="2" />
          <polyline points="32,30 37,48" stroke="#64748b" strokeWidth="2" />
        </svg>
      );
    case 'tin-box':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="13" y="21" width="38" height="29" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="2.2" />
          <rect x="11" y="15" width="42" height="8" rx="3" fill="#cbd5e1" stroke="#334155" strokeWidth="2.2" />
          <rect x="25" y="30" width="14" height="10" rx="2" fill="#f8fafc" stroke="#475569" strokeWidth="1.6" />
        </svg>
      );

    // ОРГАНИКА
    case 'banana-peel':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="29" y="10" width="6" height="9" rx="2" fill="#78350f" />
          <path d="M30 19c-2 15-10 25-18 28 6 4 14 2 20-8-2 8 2 14 10 14-5-8-8-18-8-34h-4Z" fill="#fde047" stroke="#a16207" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M34 19c3 12 10 20 18 23-5 4-11 2-15-5" fill="#facc15" stroke="#a16207" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'apple-core':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M32 10v6" stroke="#78350f" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 16c9-3 19-3 28 0 0 5-7 7-10 16 3 9 10 11 10 16-9 3-19 3-28 0 0-5 7-7 10-16-3-9-10-11-10-16Z" fill="#fef3c7" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 16c9-3 19-3 28 0" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 48c9 3 19 3 28 0" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
          <circle cx="30" cy="31" r="1.8" fill="#78350f" />
          <circle cx="34" cy="34" r="1.8" fill="#78350f" />
        </svg>
      );
    case 'eggshell':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M16 33c0 12 7 19 16 19s16-7 16-19l-5 4-5-6-6 6-6-6-5 6-5-4Z"
            fill="#fef3c7"
            stroke="#b45309"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M21 20c3-5 7-8 11-8 5 0 9 4 12 10l-6-3-6 4-6-4-5 1Z" fill="#fde68a" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'veggie-peels':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M15 40c4-14 14-20 26-22-2 10-10 22-22 25-2 0-4-1-4-3Z" fill="#fb923c" stroke="#9a3412" strokeWidth="2.2" />
          <path d="M26 48c7-11 16-14 25-12-3 9-12 16-22 16-2 0-4-2-3-4Z" fill="#d97706" stroke="#78350f" strokeWidth="2.2" />
        </svg>
      );
    case 'bread-crust':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M14 27c0-9 8-14 18-14s18 5 18 14c0 3-1 5-3 7v14a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V34c-2-2-3-4-3-7Z"
            fill="#fde68a"
            stroke="#92400e"
            strokeWidth="3"
          />
          <circle cx="27" cy="31" r="2" fill="#d97706" />
          <circle cx="37" cy="37" r="2.2" fill="#d97706" />
        </svg>
      );
    case 'leaves':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M46 15C28 15 16 25 16 40c0 3 .7 5.8 2 8.2 3.2-7 9.6-12 18.8-16-6.8 5-11.2 10.6-13.8 16.4 2.4.6 5 .9 7.8.9 13.2 0 21.2-8.8 21.2-23.5 0-3.7-.7-7.1-2-9.5-1.1-.3-2.5-.5-4-.5Z"
            fill="#84cc16"
            stroke="#3f6212"
            strokeWidth="2.2"
          />
        </svg>
      );
    case 'orange-peel':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path
            d="M14 34c2 11 10 17 20 17s18-6 18-17c-6 3-12 4-19 4s-13-1-19-4Z"
            fill="#fb923c"
            stroke="#c2410c"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M22 26c4-8 16-10 22-4-5 3-12 5-22 4Z"
            fill="#fdba74"
            stroke="#c2410c"
            strokeWidth="2"
          />
        </svg>
      );

    // ОПАСНЫЕ ОТХОДЫ
    case 'battery':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="27" y="8" width="10" height="5" rx="1.5" fill="#94a3b8" />
          <rect x="20" y="13" width="24" height="42" rx="4" fill="#fb7185" stroke="#881337" strokeWidth="2.2" />
          <rect x="20" y="34" width="24" height="21" rx="3" fill="#1e293b" />
          <path d="M32 19v6m-3-3h6" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="29" y1="45" x2="35" y2="45" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'cfl-lamp':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <path d="M23 18a9 9 0 0 1 18 0c0 5-18 5-18 10s18 5 18 10H23" stroke="#0284c7" strokeWidth="4.2" strokeLinecap="round" />
          <rect x="22" y="39" width="20" height="8" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
          <rect x="25" y="47" width="14" height="8" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
        </svg>
      );
    case 'mercury-thermometer':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <g transform="rotate(35 32 32)">
            <rect x="27" y="9" width="10" height="36" rx="5" fill="#f8fafc" stroke="#475569" strokeWidth="2.2" />
            <circle cx="32" cy="48" r="7" fill="#e11d48" stroke="#881337" strokeWidth="2" />
            <rect x="30" y="21" width="4" height="24" rx="2" fill="#e11d48" />
          </g>
        </svg>
      );
    case 'aerosol-can':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="28" y="8" width="8" height="6" rx="1.5" fill="#475569" />
          <path d="M22 18c0-3 4-4 10-4s10 1 10 4v34a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3V18Z" fill="#f43f5e" stroke="#881337" strokeWidth="2.2" />
          <path d="M32 25 40 39H24L32 25Z" fill="#fef08a" stroke="#881337" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'li-ion-battery':
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <rect x="17" y="12" width="30" height="40" rx="5" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="22" y="8" width="6" height="4" rx="1" fill="#fbbf24" />
          <rect x="36" y="8" width="6" height="4" rx="1" fill="#fbbf24" />
          <path d="M34 22 26 34h6l-2 9 9-12h-6l1-9Z" fill="#fbbf24" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
          <circle cx="32" cy="32" r="18" fill="#a7f3d0" stroke="#059669" strokeWidth="2.2" />
        </svg>
      );
  }
};
