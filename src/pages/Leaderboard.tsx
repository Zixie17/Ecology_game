import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconArrowLeft, IconTrophy } from '../components/Icons';
import { EmptyLeaderboardIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { fetchLeaderboard } from '../lib/api';
import { GAME_IDS, GAMES_META, UI_LIMITS, UI_TEXT } from '../lib/constants';
import type { LeaderboardResponse, LeaderboardTab } from '../types';

const TABS: { id: LeaderboardTab; label: string }[] = [
  { id: 'all', label: 'Общий зачёт' },
  ...GAME_IDS.map((id) => ({ id, label: GAMES_META[id].title })),
  { id: 'groups', label: 'Группы' },
];

function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'bg-sun-100 text-sun-800 border-sun-200';
  if (rank === 2) return 'bg-slate-100 text-slate-700 border-slate-200';
  if (rank === 3) return 'bg-orange-100 text-orange-800 border-orange-200';
  return 'bg-eco-50 text-eco-800 border-eco-100';
}

export const Leaderboard: React.FC = () => {
  const navigate = useNavigate();
  const { player, playSound } = useApp();
  const [tab, setTab] = useState<LeaderboardTab>('all');
  const [data, setData] = useState<LeaderboardResponse | null>(null);

  const load = useCallback(async () => {
    const res = await fetchLeaderboard(tab);
    setData(res);
  }, [tab]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      void load();
    }, UI_LIMITS.leaderboardAutoRefreshMs);
    return () => window.clearInterval(timer);
  }, [load]);

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sun-400 to-amber-500 text-white flex items-center justify-center shadow-card shrink-0">
              <IconTrophy size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">Рейтинг</h1>
              <p className="text-sm text-ink-secondary font-semibold">
                {tab === 'all'
                  ? 'Общий рейтинг считается по сумме нормированных лучших результатов (~1000 за игру).'
                  : tab === 'groups'
                    ? 'Топ-10 учебных групп по сумме общих результатов участников.'
                    : 'В рейтинге отдельной игры отображаются исходные очки.'}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
          >
            <IconArrowLeft size={18} />
            <span>{UI_TEXT.nav.home}</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Вкладки рейтинга">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  playSound('click');
                  setTab(item.id);
                }}
                className={[
                  'min-h-[44px] px-4 py-2 rounded-control text-sm font-extrabold transition-all duration-fast',
                  active
                    ? 'bg-gradient-to-r from-eco-600 to-teal-600 text-white shadow-card'
                    : 'bg-white text-ink-secondary border border-eco-100 hover:bg-eco-50 hover:text-eco-900',
                ].join(' ')}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <Card>
          {!data ? (
            <div className="space-y-3 py-2" aria-label="Загрузка рейтинга">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-14 rounded-control bg-surface-muted animate-pulse"
                />
              ))}
            </div>
          ) : tab === 'groups' ? (
            data.groups.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <EmptyLeaderboardIllustration className="w-44 h-auto mx-auto" />
                <p className="text-ink-secondary font-bold">{UI_TEXT.messages.emptyLeaderboard}</p>
              </div>
            ) : (
              <ul className="divide-y divide-eco-50">
                {data.groups.map((g) => (
                  <li key={g.group} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center font-extrabold text-sm ${getRankBadgeClass(g.rank)}`}
                      >
                        {g.rank}
                      </span>
                      <div>
                        <div className="font-extrabold text-ink-primary">{g.group}</div>
                        <div className="text-xs font-semibold text-ink-muted">
                          Участников: {g.playersCount}
                        </div>
                      </div>
                    </div>
                    <span className="font-extrabold text-eco-800 text-lg tabular-nums">
                      {g.totalScore}
                    </span>
                  </li>
                ))}
              </ul>
            )
          ) : data.entries.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <EmptyLeaderboardIllustration className="w-44 h-auto mx-auto" />
              <p className="text-ink-secondary font-bold">{UI_TEXT.messages.emptyLeaderboard}</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {data.entries.map((entry) => {
                const isCurrent = entry.playerId === player.playerId;
                return (
                  <li
                    key={`${entry.playerId}_${entry.rank}`}
                    className={[
                      'flex items-center justify-between gap-3 py-2.5 px-3 rounded-control transition-colors',
                      isCurrent
                        ? 'bg-eco-50 border border-eco-200'
                        : 'hover:bg-surface-muted/60',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center font-extrabold text-sm shrink-0 ${getRankBadgeClass(entry.rank)}`}
                      >
                        {entry.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="font-extrabold text-ink-primary truncate">
                          {entry.name}{' '}
                          {isCurrent && (
                            <span className="ml-1 text-xs font-extrabold text-eco-700">(Вы)</span>
                          )}
                        </div>
                        {entry.group && (
                          <div className="text-xs font-bold text-teal-700">{entry.group}</div>
                        )}
                      </div>
                    </div>
                    <span className="font-extrabold text-eco-800 text-lg tabular-nums shrink-0">
                      {entry.score}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </motion.div>
    </Layout>
  );
};
