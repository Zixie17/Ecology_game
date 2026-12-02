import React from 'react';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../lib/constants';
import { IconVolumeOff, IconVolumeOn } from './Icons';

export interface SoundToggleProps {
  compact?: boolean;
}

export const SoundToggle: React.FC<SoundToggleProps> = ({ compact = false }) => {
  const { muted, toggleMute } = useApp();
  const label = muted ? UI_TEXT.nav.soundOff : UI_TEXT.nav.soundOn;

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-label={label}
      aria-pressed={!muted}
      title={label}
      className={[
        'min-h-[48px] min-w-[48px] inline-flex items-center justify-center gap-2 rounded-control',
        'border border-eco-200/80 bg-white/90 text-eco-900 font-bold shadow-sm',
        'hover:bg-eco-50 hover:border-eco-300 active:scale-[0.97] transition-all duration-fast',
        compact ? 'px-3' : 'px-4',
      ].join(' ')}
    >
      {muted ? <IconVolumeOff size={20} /> : <IconVolumeOn size={20} />}
      {!compact && <span className="hidden sm:inline text-sm">{muted ? 'Без звука' : 'Звук'}</span>}
    </button>
  );
};
