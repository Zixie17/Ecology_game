import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import {
  IconAlert,
  IconArrowLeft,
  IconCheck,
  IconLock,
  IconSparkles,
  IconUser,
  IconUsers,
} from '../components/Icons';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { validateGroup, validateNickname } from '../data/profanity';
import { fetchLeaderboard } from '../lib/api';
import { UI_LIMITS, UI_TEXT } from '../lib/constants';
import { isGroupLocked } from '../lib/storage';

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 1) return 2;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const tmp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = tmp;
    }
  }
  return dp[n];
}

export const Nickname: React.FC = () => {
  const { player, updatePlayer, playSound } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const groupLocked = isGroupLocked(player.playerId) && Boolean(player.group);

  const [name, setName] = useState(player.name);
  const [group, setGroup] = useState(player.group);
  const [touched, setTouched] = useState(player.name.length > 0);
  const [groupTouched, setGroupTouched] = useState(player.group.length > 0);
  const [existingGroups, setExistingGroups] = useState<{ group: string; playersCount: number }[]>([]);
  const [dismissedSuggestionFor, setDismissedSuggestionFor] = useState('');

  const nextPath = searchParams.get('next') || '/';

  useEffect(() => {
    let active = true;
    void fetchLeaderboard('groups').then((res) => {
      if (!active) return;
      const sorted = [...res.groups]
        .sort((a, b) => b.playersCount - a.playersCount || b.totalScore - a.totalScore)
        .slice(0, 12)
        .map((g) => ({ group: g.group, playersCount: g.playersCount }));
      setExistingGroups(sorted);
    });
    return () => {
      active = false;
    };
  }, []);

  const validation = useMemo(() => validateNickname(name), [name]);
  const groupValidation = useMemo(() => validateGroup(group), [group]);

  const typoSuggestion = useMemo(() => {
    if (groupLocked || !groupValidation.valid) return null;
    const norm = groupValidation.normalized;
    if (dismissedSuggestionFor === norm) return null;
    if (existingGroups.some((g) => g.group === norm)) return null;
    const close = existingGroups.find((g) => levenshtein(g.group, norm) === 1);
    return close?.group ?? null;
  }, [groupLocked, groupValidation, existingGroups, dismissedSuggestionFor]);

  const showError = touched && !validation.valid;
  const showGroupError = !groupLocked && groupTouched && !groupValidation.valid;
  const canSubmit = validation.valid && (groupLocked || groupValidation.valid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setGroupTouched(true);
    if (!canSubmit) {
      playSound('wrong');
      return;
    }

    updatePlayer(validation.trimmed, groupLocked ? player.group : groupValidation.normalized);
    playSound('correct');
    navigate(nextPath.startsWith('/') ? nextPath : '/');
  };

  return (
    <Layout maxWidthClass="max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
      >
        <Card padding="lg" className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-eco-500 via-teal-500 to-sun-400"
          />

          <div className="space-y-6 pt-1">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-eco-500 to-teal-600 text-white flex items-center justify-center shadow-card shrink-0">
                <IconUser size={28} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">
                  Профиль участника
                </h1>
                <p className="text-sm sm:text-base text-ink-secondary mt-1">
                  Укажи имя и учебную группу — все игры идут в командный зачёт твоей группы.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="nickname-input"
                    className="text-sm font-extrabold text-ink-primary"
                  >
                    Никнейм <span className="text-coral-600">*</span>
                  </label>
                  <span className="text-xs font-bold text-ink-muted tabular-nums">
                    {name.trim().length}/{UI_LIMITS.nicknameMaxLen}
                  </span>
                </div>

                <div className="relative">
                  <input
                    id="nickname-input"
                    type="text"
                    value={name}
                    maxLength={UI_LIMITS.nicknameMaxLen}
                    autoComplete="nickname"
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!touched) setTouched(true);
                    }}
                    onBlur={() => setTouched(true)}
                    placeholder="Например: ЭкоЛидер"
                    aria-invalid={showError}
                    aria-describedby="nickname-hint"
                    className={[
                      'w-full min-h-[52px] rounded-control border-2 bg-white px-4 pr-11 py-3 text-base font-bold text-ink-primary transition-colors',
                      'focus:outline-none',
                      showError
                        ? 'border-coral-400 focus:border-coral-500 bg-coral-50/30'
                        : validation.valid
                          ? 'border-eco-400 focus:border-eco-600'
                          : 'border-eco-200 focus:border-eco-500',
                    ].join(' ')}
                  />
                  {touched && (
                    <span
                      aria-hidden="true"
                      className={[
                        'absolute right-3.5 top-1/2 -translate-y-1/2',
                        validation.valid ? 'text-eco-600' : 'text-coral-500',
                      ].join(' ')}
                    >
                      {validation.valid ? <IconCheck size={20} /> : <IconAlert size={20} />}
                    </span>
                  )}
                </div>

                {showError ? (
                  <p
                    id="nickname-hint"
                    role="alert"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-coral-700 bg-coral-50 border border-coral-200 rounded-xl px-3 py-2 w-full"
                  >
                    <IconAlert size={16} className="shrink-0" />
                    <span>{validation.error}</span>
                  </p>
                ) : (
                  <p id="nickname-hint" className="mt-1.5 text-xs font-semibold text-ink-muted">
                    От {UI_LIMITS.nicknameMinLen} до {UI_LIMITS.nicknameMaxLen} символов, минимум 2 буквы.
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="group-input"
                    className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink-primary"
                  >
                    <IconUsers size={16} className="text-teal-700" />
                    <span>
                      Учебная группа <span className="text-coral-600">*</span>
                    </span>
                  </label>
                  <span className="text-xs font-bold text-ink-muted tabular-nums">
                    {groupValidation.normalized.length}/{UI_LIMITS.groupMaxLen}
                  </span>
                </div>

                {groupLocked ? (
                  <div className="rounded-control border-2 border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <IconLock size={18} className="text-slate-500 shrink-0" />
                      <span className="text-base font-extrabold text-ink-primary">
                        {player.group}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-ink-muted">
                      Группу может изменить организатор
                    </span>
                  </div>
                ) : (
                  <>
                    <input
                      id="group-input"
                      type="text"
                      value={group}
                      maxLength={UI_LIMITS.groupMaxLen}
                      onChange={(e) => {
                        setGroup(e.target.value);
                        if (!groupTouched) setGroupTouched(true);
                      }}
                      onBlur={() => setGroupTouched(true)}
                      placeholder="Например: ИС-21"
                      aria-invalid={showGroupError}
                      className={[
                        'w-full min-h-[52px] rounded-control border-2 bg-white px-4 py-3 text-base font-bold text-ink-primary focus:outline-none transition-colors',
                        showGroupError
                          ? 'border-coral-400 focus:border-coral-500 bg-coral-50/30'
                          : groupValidation.valid
                            ? 'border-eco-400 focus:border-eco-600'
                            : 'border-eco-200 focus:border-eco-500',
                      ].join(' ')}
                    />

                    {showGroupError ? (
                      <p
                        role="alert"
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-coral-700 bg-coral-50 border border-coral-200 rounded-xl px-3 py-2 w-full"
                      >
                        <IconAlert size={16} className="shrink-0" />
                        <span>{groupValidation.error}</span>
                      </p>
                    ) : groupValidation.normalized ? (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-pill bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-900">
                        <IconSparkles size={14} className="text-teal-600" />
                        <span>В командном зачёте:</span>
                        <span className="font-extrabold">{groupValidation.normalized}</span>
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs font-semibold text-ink-muted">
                        Обязательно, 2–{UI_LIMITS.groupMaxLen} символов. Разные написания («ис 21», «ИС-21») объединяются.
                      </p>
                    )}

                    {typoSuggestion && (
                      <div className="mt-2.5 rounded-xl bg-sun-50 border border-sun-200 p-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-ink-primary">
                          Вы имели в виду <span className="font-extrabold text-eco-800">{typoSuggestion}</span>?
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              playSound('click');
                              setGroup(typoSuggestion);
                            }}
                          >
                            Да
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              playSound('click');
                              setDismissedSuggestionFor(groupValidation.normalized);
                            }}
                          >
                            Нет, это другая группа
                          </Button>
                        </div>
                      </div>
                    )}

                    {existingGroups.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <div className="text-xs font-bold text-ink-muted">
                          Уже участвуют (нажмите, чтобы выбрать):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {existingGroups.map((g) => {
                            const selected = groupValidation.normalized === g.group;
                            return (
                              <button
                                key={g.group}
                                type="button"
                                onClick={() => {
                                  playSound('click');
                                  setGroup(g.group);
                                  setGroupTouched(true);
                                }}
                                className={[
                                  'min-h-[36px] px-3 py-1 rounded-pill text-xs font-extrabold border transition-colors',
                                  selected
                                    ? 'bg-eco-600 text-white border-eco-600'
                                    : 'bg-white text-ink-secondary border-eco-200 hover:bg-eco-50',
                                ].join(' ')}
                              >
                                {g.group} ({g.playersCount})
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button type="submit" fullWidth size="lg" disabled={!canSubmit}>
                  <IconCheck size={20} />
                  <span>Сохранить и продолжить</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    playSound('click');
                    navigate('/');
                  }}
                >
                  <IconArrowLeft size={18} />
                  <span>{UI_TEXT.nav.back}</span>
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </motion.div>
    </Layout>
  );
};
