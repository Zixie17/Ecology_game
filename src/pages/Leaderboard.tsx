import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconAlert, IconArrowLeft, IconRefresh, IconTrophy } from '../components/Icons';
import { EmptyLeaderboardIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { fetchLeaderboard } from '../lib/api';
import { GAME_IDS, GAMES_META, GROUP_TOP_N, UI_LIMITS, UI_TEXT } from '../lib/constants';
import { normalizeGroup } from '../lib/group';
import type { GroupLeaderboardEntry, LeaderboardResponse, LeaderboardTab } from '../types';

const TABS: { id: LeaderboardTab; label: string }[] = [
  { id: 'groups', label: 'Группы' },
  { id: 'all', label: 'Игроки' },
  ...GAME_IDS.map((id) => ({ id, label: GAMES_META[id].title })),
];

function getRankBadgeClass(rank: number): string {
  if (rank === 1) return 'bg-sun-100 text-sun-800 border-sun-300';
  if (rank === 2) return 'bg-slate-100 text-slate-700 border-slate-300';
  if (rank === 3) return 'bg-orange-100 text-orange-800 border-orange-300';
  return 'bg-eco-50 text-eco-800 border-eco-100';
}

function getGroupRuleLine(): string {
  if (GROUP_TOP_N > 0) {
    return `Очки группы = сумма лучших результатов топ-${GROUP_TOP_N} участников группы.`;
  }
  return 'Очки группы = сумма общих результатов всех участников группы.';
}

const GroupPodium: React.FC<{
  groups: GroupLeaderboardEntry[];
  currentGroup: string;
  tvMode: boolean;
}> = ({ groups, currentGroup, tvMode }) => {
  const top3 = groups.slice(0, 3);
  if (top3.length === 0) return null;

  // На десктопе порядок подиума: 2-е, 1-е (крупнее), 3-е
  const ordered = top3.length >= 2 ? [top3[1], top3[0], ...(top3[2] ? [top3[2]] : [])] : [top3[0]];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
      {ordered.map((g) => {
        const isFirst = g.rank === 1;
        const isMine = currentGroup && g.group === currentGroup;
        const cardStyle =
          g.rank === 1
            ? 'bg-gradient-to-br from-sun-50 via-amber-50 to-white border-sun-300 shadow-elevated'
            : g.rank === 2
              ? 'bg-gradient-to-br from-slate-50 to-white border-slate-300'
              : 'bg-gradient-to-br from-orange-50 to-white border-orange-200';
        const medalLabel = g.rank === 1 ? '1 место' : g.rank === 2 ? '2 место' : '3 место';

        return (
          <div
            key={g.group}
            className={[
              'rounded-card border-2 p-4 text-center transition-all',
              cardStyle,
              isFirst ? 'sm:py-6 sm:scale-[1.03]' : 'sm:py-4',
              isMine ? 'ring-2 ring-eco-500 ring-offset-2' : '',
            ].join(' ')}
          >
            <div
              className={`inline-flex items-center rounded-pill border px-2.5 py-0.5 text-xs font-extrabold ${getRankBadgeClass(g.rank)}`}
            >
              {medalLabel}
            </div>
            <div
              className={[
                'font-extrabold text-ink-primary mt-2 truncate',
                tvMode ? (isFirst ? 'text-3xl' : 'text-2xl') : isFirst ? 'text-2xl' : 'text-xl',
              ].join(' ')}
            >
              {g.group}
            </div>
            <div
              className={[
                'font-extrabold text-eco-800 tabular-nums mt-1',
                tvMode ? (isFirst ? 'text-3xl' : 'text-2xl') : isFirst ? 'text-2xl' : 'text-xl',
              ].join(' ')}
            >
              {g.totalScore.toLocaleString('ru-RU')}
            </div>
            <div className="text-xs font-bold text-ink-muted mt-1">
              Участников: {g.playersCount}
              {GROUP_TOP_N > 0 && g.playersCount > g.countedPlayersCount
                ? ` (в зачёте ${g.countedPlayersCount})`
                : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Leaderboard: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tvMode = searchParams.get('tv') === '1';

  const { player, config, playSound } = useApp();
  const [tab, setTab] = useState<LeaderboardTab>('groups');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentGroup = normalizeGroup(player.group);

  const load = useCallback(async () => {
    try {
      setErrorMsg(null);
      const activeTab = tvMode ? 'groups' : tab;
      const res = await fetchLeaderboard(activeTab);
      setData(res);
    } catch {
      setErrorMsg('Не удалось загрузить рейтинг. Попробуйте снова.');
    }
  }, [tab, tvMode]);

  useEffect(() => {
    void load();

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void load();
      }
    }, UI_LIMITS.leaderboardAutoRefreshMs);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void load();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [load]);

  const activeTab = tvMode ? 'groups' : tab;
  const groupsList = data?.groups ?? [];
  const leaderGroup = groupsList[0] ?? null;
  const maxGroupScore = leaderGroup?.totalScore ?? 0;
  const isFinished = data?.competitionFinished ?? config.competitionFinished;

  return (
    <Layout hideTopBar={tvMode} maxWidthClass={tvMode ? 'max-w-5xl' : 'max-w-4xl'}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-5"
      >
        {!tvMode && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sun-400 to-amber-500 text-white flex items-center justify-center shadow-card shrink-0">
                <IconTrophy size={24} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">Рейтинг</h1>
                <p className="text-sm text-ink-secondary font-semibold">
                  {activeTab === 'groups'
                    ? getGroupRuleLine()
                    : activeTab === 'all'
                      ? 'Общий рейтинг игроков по сумме нормированных лучших результатов (~1000 за игру).'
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
        )}

        {isFinished && leaderGroup && (
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="rounded-card bg-gradient-to-r from-sun-400 via-amber-500 to-orange-500 text-white p-5 shadow-elevated text-center space-y-1"
          >
            <div className="text-xs font-extrabold uppercase tracking-widest opacity-90">
              Соревнование завершено
            </div>
            <div className={tvMode ? 'text-4xl font-extrabold' : 'text-2xl sm:text-3xl font-extrabold'}>
              Победитель: {leaderGroup.group}
            </div>
            <div className="text-sm sm:text-base font-bold opacity-95">
              {leaderGroup.totalScore.toLocaleString('ru-RU')} очков • Участников: {leaderGroup.playersCount}
            </div>
          </motion.div>
        )}

        {!isFinished && activeTab === 'groups' && leaderGroup && (
          <div className="rounded-card bg-gradient-to-r from-eco-600 to-teal-700 text-white p-4 sm:p-5 shadow-card flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <IconTrophy size={tvMode ? 32 : 24} className="text-sun-300 shrink-0" />
              <div className={tvMode ? 'text-2xl sm:text-3xl font-extrabold' : 'text-lg sm:text-xl font-extrabold'}>
                Лидирует: {leaderGroup.group}, {leaderGroup.totalScore.toLocaleString('ru-RU')} очков
              </div>
            </div>
            {tvMode && (
              <div className="text-sm font-bold text-eco-100">{getGroupRuleLine()}</div>
            )}
          </div>
        )}

        {!tvMode && (
          <>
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

            <div className="flex flex-wrap items-center justify-between gap-2">
              {data && (
                <div
                  className={[
                    'inline-flex items-center gap-2 rounded-pill border px-3.5 py-1.5 text-xs font-extrabold',
                    data.source === 'api'
                      ? 'bg-eco-50 border-eco-200 text-eco-800'
                      : 'bg-sun-50 border-sun-200 text-sun-800',
                  ].join(' ')}
                >
                  {data.source === 'api' ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-eco-500 animate-pulse" aria-hidden="true" />
                      <span>{UI_TEXT.messages.sharedLeaderboard}</span>
                    </>
                  ) : (
                    <>
                      <IconAlert size={14} className="shrink-0" />
                      <span>{UI_TEXT.messages.savedLocally}</span>
                    </>
                  )}
                </div>
              )}

              {(errorMsg || data?.source === 'local') && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    playSound('click');
                    void load();
                  }}
                >
                  <IconRefresh size={15} />
                  <span>Повторить</span>
                </Button>
              )}
            </div>
          </>
        )}

        {errorMsg && (
          <Card className="border-coral-200 bg-coral-50/60 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-coral-800">{errorMsg}</p>
            {!tvMode && (
              <Button size="sm" variant="outline" onClick={() => void load()}>
                <IconRefresh size={15} />
                <span>Повторить</span>
              </Button>
            )}
          </Card>
        )}

        {activeTab === 'groups' && groupsList.length > 0 && (
          <GroupPodium groups={groupsList} currentGroup={currentGroup} tvMode={tvMode} />
        )}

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
          ) : activeTab === 'groups' ? (
            groupsList.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <EmptyLeaderboardIllustration className="w-44 h-auto mx-auto" />
                <p className="text-ink-secondary font-bold">{UI_TEXT.messages.emptyLeaderboard}</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {groupsList.map((g) => {
                  const isMine = currentGroup && g.group === currentGroup;
                  const pct = maxGroupScore > 0 ? Math.max(4, Math.round((g.totalScore / maxGroupScore) * 100)) : 0;
                  return (
                    <li
                      key={g.group}
                      className={[
                        'rounded-control p-3 transition-colors border',
                        isMine
                          ? 'bg-eco-50 border-eco-300'
                          : 'bg-white border-eco-100',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center font-extrabold text-sm shrink-0 ${getRankBadgeClass(g.rank)}`}
                          >
                            {g.rank}
                          </span>
                          <div className="min-w-0">
                            <div className={['font-extrabold text-ink-primary truncate', tvMode ? 'text-xl' : 'text-base'].join(' ')}>
                              {g.group}{' '}
                              {isMine && (
                                <span className="ml-1 text-xs font-extrabold text-eco-700">(Ваша группа)</span>
                              )}
                            </div>
                            <div className="text-xs font-semibold text-ink-muted">
                              Участников: {g.playersCount}
                              {GROUP_TOP_N > 0 && g.playersCount > g.countedPlayersCount
                                ? ` • в зачёте топ-${g.countedPlayersCount}`
                                : ''}
                            </div>
                          </div>
                        </div>
                        <span className={['font-extrabold text-eco-800 tabular-nums shrink-0', tvMode ? 'text-2xl' : 'text-lg'].join(' ')}>
                          {g.totalScore.toLocaleString('ru-RU')}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-eco-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-eco-500 to-teal-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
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
                      {entry.score.toLocaleString('ru-RU')}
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
