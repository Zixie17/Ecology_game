import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchConfig, flushPendingScores } from '../lib/api';
import {
  getLocalConfig,
  getPlayerProfile,
  savePlayerProfile,
} from '../lib/storage';
import { useSound, type SoundEffect } from '../hooks/useSound';
import type { AppConfig, PlayerProfile } from '../types';

interface AppContextValue {
  player: PlayerProfile;
  updatePlayer: (name: string, group: string) => PlayerProfile;
  config: AppConfig;
  refreshConfig: () => Promise<void>;
  setConfigState: (next: AppConfig) => void;
  muted: boolean;
  toggleMute: () => void;
  playSound: (effect: SoundEffect) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [player, setPlayer] = useState<PlayerProfile>(() => getPlayerProfile());
  const [config, setConfig] = useState<AppConfig>(() => getLocalConfig());
  const { muted, toggleMute, play } = useSound();

  const refreshConfig = useCallback(async () => {
    const latest = await fetchConfig();
    setConfig(latest);
  }, []);

  useEffect(() => {
    void refreshConfig();
    void flushPendingScores();

    const handleOnline = () => {
      void flushPendingScores();
      void refreshConfig();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshConfig();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshConfig]);

  const updatePlayer = useCallback((name: string, group: string) => {
    const saved = savePlayerProfile(name, group);
    setPlayer(saved);
    return saved;
  }, []);

  return (
    <AppContext.Provider
      value={{
        player,
        updatePlayer,
        config,
        refreshConfig,
        setConfigState: setConfig,
        muted,
        toggleMute,
        playSound: play,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp должен использоваться внутри AppProvider');
  }
  return ctx;
}
