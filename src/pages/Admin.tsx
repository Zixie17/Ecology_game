import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconArrowLeft, IconLock, IconSliders } from '../components/Icons';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { adminManageConfig, adminResetLeaderboard } from '../lib/api';
import { GAME_IDS, GAMES_META, UI_TEXT } from '../lib/constants';
import type { GameId } from '../types';

export const Admin: React.FC = () => {
  const navigate = useNavigate();
  const { config, setConfigState } = useApp();
  const [pin, setPin] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleToggleGame = async (gameId: GameId) => {
    if (!pin.trim()) {
      setStatusMsg('Введите PIN-код администратора.');
      return;
    }
    const disabled = config.disabledGames.includes(gameId)
      ? config.disabledGames.filter((g) => g !== gameId)
      : [...config.disabledGames, gameId];

    const res = await adminManageConfig(pin.trim(), { disabledGames: disabled });
    if (!res.ok) {
      setStatusMsg(res.error ?? 'Ошибка сохранения');
      return;
    }
    setConfigState(res.config);
    setStatusMsg(
      res.source === 'local'
        ? 'Настройки обновлены локально (режим без API).'
        : 'Настройки сохранены на сервере.',
    );
  };

  const handleReset = async () => {
    if (!pin.trim()) {
      setStatusMsg('Введите PIN-код администратора.');
      return;
    }
    const res = await adminResetLeaderboard(pin.trim());
    setStatusMsg(
      res.ok
        ? res.source === 'local'
          ? 'Локальный рейтинг сброшен.'
          : 'Серверный и локальный рейтинг сброшены.'
        : (res.error ?? 'Ошибка сброса'),
    );
  };

  return (
    <Layout maxWidthClass="max-w-2xl">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-eco-600 to-teal-700 text-white flex items-center justify-center shadow-card">
              <IconSliders size={22} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">Админ-панель</h1>
          </div>
          <Button variant="outline" onClick={() => navigate('/')}>
            <IconArrowLeft size={18} />
            <span>{UI_TEXT.nav.home}</span>
          </Button>
        </div>

        <Card className="space-y-5">
          <div>
            <label
              htmlFor="admin-pin"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink-primary mb-1.5"
            >
              <IconLock size={15} className="text-eco-700" />
              <span>PIN-код администратора</span>
            </label>
            <input
              id="admin-pin"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Введите PIN"
              className="w-full min-h-[48px] rounded-control border-2 border-eco-200 px-4 py-2 text-base font-bold focus:border-eco-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2.5">
            <h2 className="text-base font-extrabold text-ink-primary">
              Включение и отключение игр
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GAME_IDS.map((id) => {
                const disabled = config.disabledGames.includes(id);
                return (
                  <Button
                    key={id}
                    variant={disabled ? 'outline' : 'secondary'}
                    onClick={() => void handleToggleGame(id)}
                  >
                    {GAMES_META[id].title}: {disabled ? 'Выкл' : 'Вкл'}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-eco-100">
            <Button variant="danger" onClick={() => void handleReset()}>
              Сбросить весь рейтинг
            </Button>
          </div>

          {statusMsg && (
            <p className="text-sm font-bold text-eco-900 bg-eco-50 border border-eco-200 rounded-xl px-3.5 py-2.5">
              {statusMsg}
            </p>
          )}
        </Card>
      </div>
    </Layout>
  );
};
