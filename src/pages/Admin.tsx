import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import {
  IconAlert,
  IconArrowLeft,
  IconEdit,
  IconLock,
  IconRefresh,
  IconSliders,
  IconTrophy,
  IconUsers,
} from '../components/Icons';
import { Layout } from '../components/Layout';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import {
  adminListPlayers,
  adminMergeGroups,
  adminResetLeaderboard,
  adminSetCompetitionFinished,
  adminSetGameEnabled,
  adminSetPlayerGroup,
  adminSetPlayerHidden,
  adminVerifyPin,
} from '../lib/api';
import { GAME_IDS, GAMES_META, UI_LIMITS, UI_TEXT } from '../lib/constants';
import type { AdminPlayerRow, AdminStats, GameId } from '../types';

export const Admin: React.FC = () => {
  const navigate = useNavigate();
  const { config, setConfigState, playSound } = useApp();

  // PIN хранится исключительно в памяти вкладки
  const [pinInput, setPinInput] = useState('');
  const [activePin, setActivePin] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [players, setPlayers] = useState<AdminPlayerRow[]>([]);
  const [stats, setStats] = useState<AdminStats>({ playersCount: 0, totalPlays: 0 });
  const [playersLoading, setPlayersLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');

  const [editingPlayer, setEditingPlayer] = useState<AdminPlayerRow | null>(null);
  const [editingGroupText, setEditingGroupText] = useState('');

  const [mergeFrom, setMergeFrom] = useState('');
  const [mergeTo, setMergeTo] = useState('');

  const loadPlayers = useCallback(
    async (pin: string) => {
      setPlayersLoading(true);
      setErrorMsg('');
      const res = await adminListPlayers(pin);
      setPlayersLoading(false);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Не удалось загрузить список игроков');
        return;
      }
      setPlayers(res.players);
      setStats(res.stats);
      if (res.config) {
        setConfigState(res.config);
      }
    },
    [setConfigState],
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = pinInput.trim();
    if (!candidate) {
      setAuthError('Введите PIN-код администратора.');
      return;
    }

    setAuthLoading(true);
    setAuthError('');
    const res = await adminVerifyPin(candidate);
    setAuthLoading(false);

    if (!res.ok) {
      playSound('wrong');
      setAuthError(res.error ?? 'Неверный PIN-код');
      return;
    }

    playSound('correct');
    setActivePin(candidate);
    setPinInput('');
    void loadPlayers(candidate);
  };

  const handleLogout = () => {
    playSound('click');
    setActivePin(null);
    setPinInput('');
    setPlayers([]);
    setStats({ playersCount: 0, totalPlays: 0 });
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleToggleCompetition = async () => {
    if (!activePin) return;
    const nextFinished = !config.competitionFinished;
    setBusyKey('competition');
    setStatusMsg('');
    setErrorMsg('');
    const res = await adminSetCompetitionFinished(activePin, nextFinished);
    setBusyKey(null);
    if (!res.ok || !res.config) {
      setErrorMsg(res.error ?? 'Ошибка изменения статуса соревнования');
      return;
    }
    setConfigState(res.config);
    setStatusMsg(
      nextFinished
        ? 'Соревнование завершено. Новые результаты не принимаются, в рейтинге показан победитель.'
        : 'Соревнование возобновлено. Приём результатов открыт.',
    );
  };

  const handleToggleGame = async (gameId: GameId) => {
    if (!activePin) return;
    const currentlyDisabled = config.disabledGames.includes(gameId);
    const nextEnabled = currentlyDisabled;

    setBusyKey(`game:${gameId}`);
    setStatusMsg('');
    setErrorMsg('');
    const res = await adminSetGameEnabled(activePin, gameId, nextEnabled);
    setBusyKey(null);

    if (!res.ok || !res.config) {
      setErrorMsg(res.error ?? 'Ошибка сохранения настроек');
      return;
    }

    setConfigState(res.config);
    setStatusMsg(
      `${GAMES_META[gameId].title}: ${nextEnabled ? 'включена' : 'отключена'} для всех игроков.`,
    );
  };

  const handleTogglePlayerHidden = async (row: AdminPlayerRow) => {
    if (!activePin) return;
    const nextHidden = !row.hidden;

    setBusyKey(`player:${row.playerId}`);
    setStatusMsg('');
    setErrorMsg('');
    const res = await adminSetPlayerHidden(activePin, row.playerId, nextHidden);
    setBusyKey(null);

    if (!res.ok || !res.config) {
      setErrorMsg(res.error ?? 'Не удалось обновить статус игрока');
      return;
    }

    setConfigState(res.config);
    setPlayers((prev) =>
      prev.map((p) => (p.playerId === row.playerId ? { ...p, hidden: nextHidden } : p)),
    );
    setStatusMsg(
      nextHidden
        ? `Игрок «${row.name}» скрыт из общего рейтинга.`
        : `Игрок «${row.name}» возвращён в общий рейтинг.`,
    );
  };

  const handleSavePlayerGroup = async () => {
    if (!activePin || !editingPlayer) return;
    setBusyKey('saveGroup');
    setErrorMsg('');
    const res = await adminSetPlayerGroup(activePin, editingPlayer.playerId, editingGroupText);
    setBusyKey(null);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Не удалось изменить группу');
      return;
    }
    setEditingPlayer(null);
    setStatusMsg(`Группа игрока «${editingPlayer.name}» обновлена.`);
    void loadPlayers(activePin);
  };

  const handleMergeGroups = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePin) return;
    setBusyKey('mergeGroups');
    setStatusMsg('');
    setErrorMsg('');
    const res = await adminMergeGroups(activePin, mergeFrom, mergeTo);
    setBusyKey(null);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Ошибка объединения групп');
      return;
    }
    setStatusMsg(
      `Объединение завершено: перенесено игроков (${res.mergedCount ?? 0}) в группу ${res.targetGroup ?? mergeTo}.`,
    );
    setMergeFrom('');
    setMergeTo('');
    void loadPlayers(activePin);
  };

  const handleConfirmReset = async () => {
    if (!activePin) return;
    if (resetConfirmText.trim().toUpperCase() !== 'СБРОС') return;

    setBusyKey('reset');
    setStatusMsg('');
    setErrorMsg('');
    const res = await adminResetLeaderboard(activePin);
    setBusyKey(null);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Ошибка сброса рейтинга');
      return;
    }

    if (res.config) {
      setConfigState(res.config);
    }
    setResetModalOpen(false);
    setResetConfirmText('');
    setPlayers([]);
    setStats({ playersCount: 0, totalPlays: 0 });
    setStatusMsg('Все рабочие данные в базе и локально полностью сброшены.');
  };

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.group.toLowerCase().includes(q) ||
        p.playerId.toLowerCase().includes(q),
    );
  }, [players, search]);

  const distinctGroups = useMemo(() => {
    const set = new Set<string>();
    for (const p of players) {
      if (p.group) set.add(p.group);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }, [players]);

  return (
    <Layout maxWidthClass="max-w-3xl">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-eco-600 to-teal-700 text-white flex items-center justify-center shadow-card">
              <IconSliders size={22} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">Админ-панель</h1>
              <p className="text-xs sm:text-sm font-semibold text-ink-muted">
                Управление соревнованием, группами и рейтингом
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activePin && (
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <IconLock size={15} />
                <span>Выйти</span>
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/')}>
              <IconArrowLeft size={18} />
              <span>{UI_TEXT.nav.home}</span>
            </Button>
          </div>
        </div>

        {!activePin ? (
          <Card className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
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
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Введите PIN"
                  className="w-full min-h-[48px] rounded-control border-2 border-eco-200 px-4 py-2 text-base font-bold focus:border-eco-500 focus:outline-none"
                />
                <p className="mt-1.5 text-xs font-semibold text-ink-muted">
                  PIN проверяется на сервере и хранится только пока открыта эта вкладка.
                </p>
              </div>

              {authError && (
                <p
                  role="alert"
                  className="inline-flex items-center gap-2 w-full text-sm font-bold text-coral-800 bg-coral-50 border border-coral-200 rounded-xl px-3.5 py-2.5"
                >
                  <IconAlert size={16} className="shrink-0" />
                  <span>{authError}</span>
                </p>
              )}

              <Button type="submit" fullWidth disabled={authLoading}>
                <IconLock size={17} />
                <span>{authLoading ? 'Проверка...' : 'Войти в админ-панель'}</span>
              </Button>
            </form>
          </Card>
        ) : (
          <div className="space-y-5">
            {statusMsg && (
              <p className="text-sm font-bold text-eco-900 bg-eco-50 border border-eco-200 rounded-xl px-4 py-3">
                {statusMsg}
              </p>
            )}

            {errorMsg && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-coral-50 border border-coral-200 rounded-xl px-4 py-3">
                <p className="text-sm font-bold text-coral-800">{errorMsg}</p>
                <Button size="sm" variant="outline" onClick={() => void loadPlayers(activePin)}>
                  <IconRefresh size={15} />
                  <span>Повторить</span>
                </Button>
              </div>
            )}

            {/* Статус соревнования */}
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={[
                    'w-11 h-11 rounded-2xl flex items-center justify-center',
                    config.competitionFinished
                      ? 'bg-sun-100 text-sun-800'
                      : 'bg-eco-50 text-eco-700',
                  ].join(' ')}
                >
                  <IconTrophy size={22} />
                </div>
                <div>
                  <div className="text-base font-extrabold text-ink-primary">
                    {config.competitionFinished ? 'Соревнование завершено' : 'Соревнование активно'}
                  </div>
                  <div className="text-xs font-semibold text-ink-muted">
                    {config.competitionFinished
                      ? 'Новые результаты не принимаются, в рейтинге показан победитель.'
                      : 'Участники могут отправлять новые результаты.'}
                  </div>
                </div>
              </div>
              <Button
                variant={config.competitionFinished ? 'secondary' : 'primary'}
                disabled={busyKey === 'competition'}
                onClick={() => void handleToggleCompetition()}
              >
                {config.competitionFinished ? 'Возобновить' : 'Завершить соревнование'}
              </Button>
            </Card>

            {/* Счётчики участников и партий */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Участников
                  </div>
                  <div className="text-3xl font-extrabold text-ink-primary tabular-nums mt-0.5">
                    {stats.playersCount}
                  </div>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-eco-50 text-eco-700 flex items-center justify-center">
                  <IconUsers size={22} />
                </div>
              </Card>

              <Card className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Сыграно партий
                  </div>
                  <div className="text-3xl font-extrabold text-ink-primary tabular-nums mt-0.5">
                    {stats.totalPlays}
                  </div>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <IconSliders size={22} />
                </div>
              </Card>
            </div>

            {/* Включение и отключение игр */}
            <Card className="space-y-3">
              <h2 className="text-base font-extrabold text-ink-primary">
                Включение и отключение игр
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GAME_IDS.map((id) => {
                  const disabled = config.disabledGames.includes(id);
                  const isBusy = busyKey === `game:${id}`;
                  return (
                    <Button
                      key={id}
                      variant={disabled ? 'outline' : 'secondary'}
                      disabled={isBusy}
                      onClick={() => void handleToggleGame(id)}
                    >
                      {GAMES_META[id].title}: {disabled ? 'Выкл' : 'Вкл'}
                    </Button>
                  );
                })}
              </div>
            </Card>

            {/* Объединение двух групп */}
            <Card className="space-y-3">
              <h2 className="text-base font-extrabold text-ink-primary">Объединить группы</h2>
              <p className="text-xs font-semibold text-ink-muted">
                Переносит всех участников из ошибочного написания группы в основное.
              </p>
              <form onSubmit={handleMergeGroups} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  list="admin-groups-list"
                  value={mergeFrom}
                  maxLength={UI_LIMITS.groupMaxLen}
                  onChange={(e) => setMergeFrom(e.target.value)}
                  placeholder="Из группы (напр. ВТ21)"
                  className="min-h-[44px] rounded-control border-2 border-eco-200 px-3 text-sm font-bold focus:border-eco-500 focus:outline-none"
                />
                <input
                  type="text"
                  list="admin-groups-list"
                  value={mergeTo}
                  maxLength={UI_LIMITS.groupMaxLen}
                  onChange={(e) => setMergeTo(e.target.value)}
                  placeholder="В группу (напр. ВТ-21)"
                  className="min-h-[44px] rounded-control border-2 border-eco-200 px-3 text-sm font-bold focus:border-eco-500 focus:outline-none"
                />
                <Button
                  type="submit"
                  disabled={!mergeFrom.trim() || !mergeTo.trim() || busyKey === 'mergeGroups'}
                >
                  Объединить
                </Button>
              </form>
              <datalist id="admin-groups-list">
                {distinctGroups.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </Card>

            {/* Список игроков */}
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-ink-primary">
                  Список игроков ({filteredPlayers.length})
                </h2>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={playersLoading}
                  onClick={() => void loadPlayers(activePin)}
                >
                  <IconRefresh size={15} />
                  <span>{playersLoading ? 'Загрузка...' : 'Обновить'}</span>
                </Button>
              </div>

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по имени или группе..."
                aria-label="Поиск игроков"
                className="w-full min-h-[44px] rounded-control border-2 border-eco-200 px-3.5 py-2 text-sm font-bold focus:border-eco-500 focus:outline-none"
              />

              {playersLoading && players.length === 0 ? (
                <div className="space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-14 rounded-control bg-surface-muted animate-pulse" />
                  ))}
                </div>
              ) : filteredPlayers.length === 0 ? (
                <p className="text-sm font-semibold text-ink-muted py-4 text-center">
                  {players.length === 0 ? 'Пока нет зарегистрированных результатов.' : 'Ничего не найдено.'}
                </p>
              ) : (
                <ul className="divide-y divide-eco-100 max-h-[420px] overflow-y-auto pr-1">
                  {filteredPlayers.map((row) => {
                    const isBusy = busyKey === `player:${row.playerId}`;
                    return (
                      <li
                        key={row.playerId}
                        className={[
                          'flex flex-wrap items-center justify-between gap-3 py-3',
                          row.hidden ? 'opacity-60' : '',
                        ].join(' ')}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-ink-primary truncate">
                              {row.name}
                            </span>
                            {row.group && (
                              <span className="rounded-pill bg-teal-50 border border-teal-200 px-2 py-0.5 text-xs font-bold text-teal-800">
                                {row.group}
                              </span>
                            )}
                            {row.hidden && (
                              <span className="rounded-pill bg-coral-50 border border-coral-200 px-2 py-0.5 text-xs font-bold text-coral-700">
                                Скрыт
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-ink-muted mt-0.5">
                            Общий счёт: <span className="font-extrabold text-eco-800">{row.total}</span>
                            {' • '}Партий: {row.playsCount}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingPlayer(row);
                              setEditingGroupText(row.group);
                            }}
                          >
                            <IconEdit size={14} />
                            <span>Группа</span>
                          </Button>
                          <Button
                            size="sm"
                            variant={row.hidden ? 'secondary' : 'outline'}
                            disabled={isBusy}
                            onClick={() => void handleTogglePlayerHidden(row)}
                          >
                            {row.hidden ? 'Вернуть' : 'Скрыть'}
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {/* Опасная зона: сброс рейтинга */}
            <Card className="border-coral-200 bg-coral-50/30 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-coral-900">Сброс рейтинга</h2>
                <p className="text-xs font-semibold text-coral-800/80">
                  Удаляет всех игроков, результаты, скрытых игроков и сбрасывает настройки. Действие необратимо.
                </p>
              </div>
              <Button
                variant="danger"
                onClick={() => {
                  setResetConfirmText('');
                  setResetModalOpen(true);
                }}
              >
                Сбросить весь рейтинг
              </Button>
            </Card>
          </div>
        )}
      </div>

      {/* Модальное окно смены группы игрока */}
      <Modal
        open={editingPlayer !== null}
        onClose={() => setEditingPlayer(null)}
        title={`Изменить группу: ${editingPlayer?.name ?? ''}`}
      >
        <div className="space-y-4">
          <input
            type="text"
            value={editingGroupText}
            maxLength={UI_LIMITS.groupMaxLen}
            onChange={(e) => setEditingGroupText(e.target.value)}
            placeholder="Например: ИС-21"
            className="w-full min-h-[46px] rounded-control border-2 border-eco-200 px-3.5 py-2 text-base font-bold focus:border-eco-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditingPlayer(null)}>
              Отмена
            </Button>
            <Button
              disabled={busyKey === 'saveGroup' || !editingGroupText.trim()}
              onClick={() => void handleSavePlayerGroup()}
            >
              Сохранить
            </Button>
          </div>
        </div>
      </Modal>

      {/* Модальное окно сброса рейтинга */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Подтверждение сброса"
      >
        <div className="space-y-4">
          <p className="text-sm font-semibold text-ink-secondary">
            Все результаты игроков в общем рейтинге будут удалены без возможности восстановления.
            Для подтверждения введите слово <span className="font-extrabold text-coral-700">СБРОС</span>:
          </p>
          <input
            type="text"
            value={resetConfirmText}
            onChange={(e) => setResetConfirmText(e.target.value)}
            placeholder="СБРОС"
            autoFocus
            className="w-full min-h-[46px] rounded-control border-2 border-coral-200 px-3.5 py-2 text-base font-extrabold uppercase focus:border-coral-500 focus:outline-none"
          />
          <div className="flex flex-col sm:flex-row gap-2.5 justify-end">
            <Button variant="outline" onClick={() => setResetModalOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              disabled={resetConfirmText.trim().toUpperCase() !== 'СБРОС' || busyKey === 'reset'}
              onClick={() => void handleConfirmReset()}
            >
              {busyKey === 'reset' ? 'Сброс...' : 'Подтвердить сброс'}
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
};
