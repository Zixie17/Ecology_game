import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import {
  IconAlert,
  IconFlame,
  IconLeaf,
  IconPlay,
  IconRefresh,
  IconStar,
  IconTrophy,
} from '../components/Icons';
import { EmptyLeaderboardIllustration, GameCoverIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { getRandomEcoFact } from '../data/facts';
import { GAME_THEME_STYLES, GAMES_META, UI_TEXT, normalizeScore } from '../lib/constants';
import { getLastGameResult } from '../lib/storage';

export const Result: React.FC = () => {
  const navigate = useNavigate();
  const { playSound } = useApp();
  const result = getLastGameResult();

  const fact = useMemo(() => {
    if (result?.fact) {
      return { topic: 'Эко-факт', text: result.fact };
    }
    return getRandomEcoFact();
  }, [result?.fact]);

  if (!result) {
    return (
      <Layout maxWidthClass="max-w-xl">
        <Card padding="lg" className="text-center space-y-5">
          <EmptyLeaderboardIllustration className="w-44 h-auto mx-auto" />
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-ink-primary">Результатов пока нет</h1>
            <p className="text-ink-secondary">
              Сыграй в любую мини-игру, чтобы увидеть итоговый счёт и факт дня.
            </p>
          </div>
          <Button onClick={() => navigate('/')}>
            <IconPlay size={18} />
            <span>{UI_TEXT.nav.home}</span>
          </Button>
        </Card>
      </Layout>
    );
  }

  const meta = GAMES_META[result.game];
  const theme = GAME_THEME_STYLES[result.game];
  const normalized = normalizeScore(result.game, result.score);

  return (
    <Layout maxWidthClass="max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: 'easeOut' }}
      >
        <Card padding="none" className="overflow-hidden">
          <div
            aria-hidden="true"
            className={`h-2 w-full bg-gradient-to-r ${theme.accentBarClass}`}
          />

          <div className="p-6 sm:p-8 text-center space-y-6">
            <div className="flex flex-col items-center gap-3">
              <GameCoverIllustration game={result.game} className="w-28 h-auto rounded-2xl shadow-sm" />

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span
                  className={`inline-flex items-center rounded-pill border px-3 py-1 text-xs font-extrabold ${theme.badgeClass}`}
                >
                  {meta.title}
                </span>

                {result.isNewRecord && (
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.12 }}
                    className="inline-flex items-center gap-1 rounded-pill bg-gradient-to-r from-sun-400 to-amber-500 text-white px-3 py-1 text-xs font-extrabold shadow-sm"
                  >
                    <IconFlame size={14} />
                    <span>Новый рекорд!</span>
                  </motion.span>
                )}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Твой результат
              </div>
              <h1 className="text-5xl sm:text-6xl font-extrabold text-ink-primary mt-1">
                <AnimatedNumber value={result.score} />
              </h1>
              <p className="text-sm font-bold text-ink-secondary mt-1.5">
                Вклад в общий рейтинг:{' '}
                <span className="text-eco-700 font-extrabold">+{normalized}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="rounded-control bg-eco-50 border border-eco-200 p-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-eco-800">
                  <IconStar size={14} className="text-sun-500" />
                  <span>Личный рекорд</span>
                </div>
                <div className="text-2xl font-extrabold text-eco-950 mt-1 tabular-nums">
                  {result.personalBest}
                </div>
              </div>

              <div className="rounded-control bg-teal-50 border border-teal-200 p-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800">
                  <IconTrophy size={14} className="text-teal-700" />
                  <span>Место в рейтинге</span>
                </div>
                <div className="text-2xl font-extrabold text-teal-900 mt-1 tabular-nums">
                  {result.rank ? `#${result.rank}` : '—'}
                </div>
              </div>
            </div>

            {/* Факт дня */}
            <div className="rounded-control bg-gradient-to-br from-eco-50 via-teal-50 to-sun-50 border border-eco-200/80 p-4 text-left space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-eco-800">
                <IconLeaf size={15} className="text-eco-600" />
                <span>Факт дня • {fact.topic}</span>
              </div>
              <p className="text-sm font-semibold text-ink-primary leading-relaxed">
                {fact.text}
              </p>
            </div>

            <p
              className={
                result.savedLocally
                  ? 'inline-flex items-center justify-center gap-1.5 text-xs font-bold text-sun-800 bg-sun-50 border border-sun-200 rounded-xl px-3.5 py-2 w-full'
                  : 'inline-flex items-center justify-center gap-1.5 text-xs font-bold text-eco-800 bg-eco-50 border border-eco-200 rounded-xl px-3.5 py-2 w-full'
              }
            >
              {result.savedLocally ? (
                <>
                  <IconAlert size={15} className="shrink-0" />
                  <span>{result.details || UI_TEXT.messages.savedLocally}</span>
                </>
              ) : (
                <>
                  <IconTrophy size={15} className="shrink-0 text-eco-700" />
                  <span>{UI_TEXT.messages.sharedLeaderboard}</span>
                </>
              )}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <Button
                fullWidth
                onClick={() => {
                  playSound('click');
                  navigate(`/play/${result.game}`);
                }}
              >
                <IconRefresh size={18} />
                <span>Играть ещё</span>
              </Button>
              <Button
                fullWidth
                variant="secondary"
                onClick={() => {
                  playSound('click');
                  navigate('/leaderboard');
                }}
              >
                <IconTrophy size={18} />
                <span>{UI_TEXT.nav.leaderboard}</span>
              </Button>
              <Button
                fullWidth
                variant="outline"
                onClick={() => {
                  playSound('click');
                  navigate('/');
                }}
              >
                <span>{UI_TEXT.nav.home}</span>
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </Layout>
  );
};
