import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import {
  IconAlert,
  IconArrowLeft,
  IconCheck,
  IconSparkles,
  IconUser,
  IconUsers,
} from '../components/Icons';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { validateNickname } from '../data/profanity';
import { UI_LIMITS, UI_TEXT } from '../lib/constants';
import { normalizeGroup } from '../lib/group';

export const Nickname: React.FC = () => {
  const { player, updatePlayer, playSound } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [name, setName] = useState(player.name);
  const [group, setGroup] = useState(player.group);
  const [touched, setTouched] = useState(player.name.length > 0);

  const nextPath = searchParams.get('next') || '/';

  const validation = useMemo(() => validateNickname(name), [name]);
  const normalizedPreview = useMemo(() => normalizeGroup(group), [group]);

  const showError = touched && !validation.valid;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!validation.valid) {
      playSound('wrong');
      return;
    }

    updatePlayer(validation.trimmed, group);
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
                  Выбери имя для таблицы лидеров. Учебную группу можно указать для командного зачёта.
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
                <label
                  htmlFor="group-input"
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink-primary mb-1.5"
                >
                  <IconUsers size={16} className="text-teal-700" />
                  <span>Группа (необязательно)</span>
                </label>
                <input
                  id="group-input"
                  type="text"
                  value={group}
                  maxLength={UI_LIMITS.groupMaxLen}
                  onChange={(e) => setGroup(e.target.value)}
                  placeholder="Например: ИС-21"
                  className="w-full min-h-[52px] rounded-control border-2 border-eco-200 bg-white px-4 py-3 text-base font-bold text-ink-primary focus:border-eco-500 focus:outline-none transition-colors"
                />
                {normalizedPreview ? (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-pill bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-900">
                    <IconSparkles size={14} className="text-teal-600" />
                    <span>В командном зачёте:</span>
                    <span className="font-extrabold">{normalizedPreview}</span>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs font-semibold text-ink-muted">
                    Разные написания вроде «ис 21» и «ИС-21» объединяются автоматически.
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button type="submit" fullWidth size="lg" disabled={!validation.valid}>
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
