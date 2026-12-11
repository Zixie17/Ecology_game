import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import {
  IconEdit,
  IconHelp,
  IconLeaf,
  IconPlay,
  IconSparkles,
  IconStar,
  IconTrophy,
} from '../components/Icons';
import { GameCoverIllustration, HeroEcoIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { fetchLeaderboard } from '../lib/api';
import {
  APP_SUBTITLE,
  APP_TITLE,
  GAME_IDS,
  GAME_THEME_STYLES,
  GAMES_META,
  UI_TEXT,
} from '../lib/constants';
import { getPlayerOverview } from '../lib/storage';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: 'easeOut' },
  },
};

export const Lobby: React.FC = () => {
  const navigate = useNavigate();
  const { player, config, playSound } = useApp();
  const [overallRank, setOverallRank] = useState<number | null>(null);

  const overview = getPlayerOverview(player.playerId);

  useEffect(() => {
    let active = true;
    void fetchLeaderboard('all').then((res) => {
      if (!active) return;
      const found = res.entries.find((e) => e.playerId === player.playerId);
      setOverallRank(found?.rank ?? null);
    });
    return () => {
      active = false;
    };
  }, [player.playerId]);

  const handlePlayGame = (gameId: (typeof GAME_IDS)[number]) => {
    playSound('click');
    if (!player.name || !player.group) {
      navigate(`/nickname?next=/play/${gameId}`);
      return;
    }
    navigate(`/play/${gameId}`);
  };

  const handleQuickPlay = () => {
    playSound('click');
    const firstEnabled = GAME_IDS.find((id) => !config.disabledGames.includes(id)) ?? 'sorting';
    handlePlayGame(firstEnabled);
  };

  return (
    <Layout>
      <div className="space-y-6 lg:space-y-4">
        {config.competitionFinished && (
          <Card className="bg-gradient-to-r from-sun-50 to-amber-50 border-sun-300 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-extrabold text-sun-900">
              <IconTrophy size={18} className="text-amber-600 shrink-0" />
              <span>Соревнование завершено организатором! Итоги доступны в рейтинге.</span>
            </div>
            <Button size="sm" variant="secondary" onClick={() => navigate('/leaderboard')}>
              Смотреть итоги
            </Button>
          </Card>
        )}

        {/* Hero-блок */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
        >
          <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-eco-600 via-eco-600 to-teal-700 text-white shadow-elevated p-5 sm:p-7 lg:px-8 lg:py-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/3 -bottom-16 w-56 h-56 rounded-full bg-sun-400/15 blur-2xl"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
              <div className="lg:col-span-8 space-y-3.5 lg:space-y-2.5">
                <div className="inline-flex items-center gap-2 rounded-pill bg-white/15 backdrop-blur-sm border border-white/25 px-3.5 py-1 text-xs sm:text-sm font-bold">
                  <IconLeaf size={16} className="text-sun-200" />
                  <span>Колледжная эколига</span>
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-3xl sm:text-4xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                    {player.name ? `Привет, ${player.name}!` : APP_TITLE}
                  </h1>
                  <p className="text-eco-50/95 text-sm sm:text-base max-w-2xl font-medium leading-snug">
                    {APP_SUBTITLE}. Проходи 4 экологические мини-игры, улучшай личные рекорды и
                    выводи свою группу в топ рейтинга.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-0.5">
                  <Button variant="hero" size="lg" onClick={handleQuickPlay} className="lg:min-h-[50px]">
                    <IconPlay size={18} />
                    <span>{UI_TEXT.nav.play}</span>
                  </Button>

                  <div className="grid grid-cols-2 sm:flex gap-2.5">
                    <Button
                      variant="glass"
                      size="md"
                      onClick={() => {
                        playSound('click');
                        navigate('/leaderboard');
                      }}
                      className="whitespace-nowrap sm:min-h-[50px] sm:px-5"
                    >
                      <IconTrophy size={18} />
                      <span>{UI_TEXT.nav.leaderboard}</span>
                    </Button>

                    <Button
                      variant="glass"
                      size="md"
                      onClick={() => {
                        playSound('click');
                        navigate('/rules');
                      }}
                      className="whitespace-nowrap sm:min-h-[50px] sm:px-5"
                    >
                      <IconHelp size={18} />
                      <span>{UI_TEXT.nav.rules}</span>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex justify-center lg:justify-end">
                <HeroEcoIllustration className="w-48 sm:w-56 lg:w-52 h-auto drop-shadow-md" />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Карточка профиля и общего результата */}
        <section aria-label="Статус игрока">
          <Card padding="sm" className="lg:py-2.5 lg:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 sm:gap-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Профиль игрока
                </div>
                <div className="text-base sm:text-lg font-extrabold text-ink-primary mt-0.5">
                  {player.name ? (
                    <>
                      <span>{player.name}</span>
                      {player.group && (
                        <span className="ml-2 inline-flex items-center rounded-pill bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-extrabold text-teal-800">
                          {player.group}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-ink-secondary font-bold">
                      Укажи имя перед первой игрой
                    </span>
                  )}
                </div>
              </div>

              {overview.totalNormalized > 0 && (
                <div className="flex items-center gap-2.5">
                  <div className="inline-flex items-center gap-1.5 rounded-control bg-eco-50 border border-eco-200 px-3 py-1.5">
                    <IconStar size={16} className="text-sun-500" />
                    <span className="text-xs font-bold text-ink-secondary">Общий счёт:</span>
                    <AnimatedNumber
                      value={overview.totalNormalized}
                      className="text-sm sm:text-base font-extrabold text-eco-900"
                    />
                  </div>
                  {overallRank !== null && (
                    <div className="inline-flex items-center gap-1 rounded-control bg-sun-50 border border-sun-200 px-3 py-1.5 text-xs sm:text-sm font-extrabold text-sun-800">
                      <IconTrophy size={15} className="text-sun-600" />
                      <span>Место #{overallRank}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                playSound('click');
                navigate('/nickname');
              }}
            >
              <IconEdit size={16} />
              <span>{player.name ? UI_TEXT.nav.changeNickname : 'Задать никнейм'}</span>
            </Button>
          </Card>
        </section>

        {/* Карточки 4 мини-игр */}
        <section aria-label="Выбор мини-игры">
          <div className="flex items-center justify-between gap-3 mb-3 lg:mb-2.5 px-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink-primary">
              Выбери мини-игру
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-ink-muted">
              <IconSparkles size={15} className="text-eco-600" />
              <span>4 дисциплины</span>
            </span>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-4"
          >
            {GAME_IDS.map((id) => {
              const meta = GAMES_META[id];
              const theme = GAME_THEME_STYLES[id];
              const isDisabled = config.disabledGames.includes(id);
              const bestScore = overview.bests[id] ?? 0;

              return (
                <motion.div key={id} variants={itemVariants} className="h-full">
                  <Card
                    interactive={!isDisabled}
                    padding="none"
                    className={[
                      'h-full overflow-hidden flex flex-col justify-between transition-colors',
                      isDisabled ? 'opacity-65' : theme.borderHoverClass,
                    ].join(' ')}
                  >
                    <div
                      aria-hidden="true"
                      className={`h-1.5 w-full bg-gradient-to-r ${theme.accentBarClass}`}
                    />

                    <div className="p-5 lg:p-4 flex-1 flex flex-col justify-between gap-4 lg:gap-3">
                      <div className="space-y-3 lg:space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <GameCoverIllustration
                            game={id}
                            className="w-28 lg:w-24 h-auto shrink-0 rounded-2xl shadow-sm"
                          />
                          <div className="flex flex-col items-end gap-1.5">
                            <span
                              className={`inline-flex items-center rounded-pill border px-3 py-1 text-xs font-extrabold ${theme.badgeClass}`}
                            >
                              {meta.badgeText}
                            </span>
                            {bestScore > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-pill bg-sun-50 border border-sun-200 px-2.5 py-0.5 text-xs font-extrabold text-sun-800">
                                <IconStar size={13} className="text-sun-500" />
                                <span>Рекорд: {bestScore}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xl lg:text-lg font-extrabold text-ink-primary">{meta.title}</h3>
                          <p className="text-xs font-bold text-teal-700 mt-0.5">{meta.subtitle}</p>
                          <p className="text-sm text-ink-secondary mt-1.5 leading-snug">
                            {isDisabled ? UI_TEXT.messages.gameDisabled : meta.description}
                          </p>
                        </div>
                      </div>

                      <Button
                        fullWidth
                        variant={theme.buttonVariant}
                        disabled={isDisabled}
                        onClick={() => handlePlayGame(id)}
                        className="lg:min-h-[44px]"
                      >
                        {!isDisabled && <IconPlay size={17} />}
                        <span>{isDisabled ? 'Временно отключена' : 'Играть'}</span>
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </section>
      </div>
    </Layout>
  );
};
