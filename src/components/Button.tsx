import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'hero' | 'glass';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'btn-sheen bg-gradient-to-r from-eco-600 to-teal-600 text-white shadow-card hover:from-eco-700 hover:to-teal-700 hover:shadow-elevated',
  secondary:
    'btn-sheen bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-card hover:from-teal-700 hover:to-cyan-700 hover:shadow-elevated',
  hero:
    'btn-sheen bg-white text-eco-800 shadow-elevated hover:bg-eco-50',
  glass:
    'bg-white/15 text-white border border-white/35 backdrop-blur-sm hover:bg-white/25 hover:border-white/60',
  outline:
    'bg-white/95 text-eco-800 border border-eco-200 shadow-sm hover:border-eco-400 hover:bg-eco-50',
  ghost:
    'bg-transparent text-ink-secondary hover:bg-eco-100/70 hover:text-eco-900',
  danger:
    'btn-sheen bg-gradient-to-r from-coral-500 to-coral-600 text-white shadow-card hover:from-coral-600 hover:to-coral-700',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-4 py-2 text-sm rounded-control',
  md: 'min-h-[48px] px-5 py-2.5 text-base rounded-control',
  lg: 'min-h-[56px] px-7 py-3.5 text-lg rounded-control',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled = false,
  type = 'button',
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        'inline-flex items-center justify-center gap-2 font-bold select-none',
        'transition-all duration-fast ease-out',
        'active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none disabled:shadow-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
};
