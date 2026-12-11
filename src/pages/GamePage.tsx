import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { IconPlay, IconRefresh } from '../components/Icons';
import { GameCoverIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { getRandomEcoFact } from '../data/facts';
import { CatcherGame, type CatcherHudSnapshot } from '../games/catcher/CatcherGame';
import { MemoryGame, type MemoryHudSnapshot } from '../games/memory/MemoryGame';
import { QuizGame, type QuizHudSnapshot } from '../games/quiz/QuizGame';
import { SortingGame, type SortingHudSnapshot } from '../games/sorting/SortingGame';
import { submitScore } from '../lib/api';
import { GAME_BALANCE, GAME_IDS, GAMES_META, UI_TEXT } from '../lib/constants';
import { setLastGameResult } from '../lib/storage';
import type { GameId } from '../types';

export const GamePage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { player, config, playSound } = useApp();

  const validGame = GAME_IDS.includes(gameId as GameId) ? (gameId as GameId) : null;
  const meta = validGame ? GAMES_META[validGame] : null;
  const isDisabled = validGame ? config.disabledGames.includes(validGame) : false;

  const initialTime =
    validGame === 'sorting'
      ? GAME_BALANCE.sorting.durationSec
      : validGame === 'catcher'
        ? GAME_BALANCE.catcher.durationSec
        : validGame === 'quiz'
          ? GAME_BALANCE.quiz.secondsPerQuestion
          : null;
  const initialLives =
    validGame === 'sorting'
      ? GAME_BALANCE.sorting.lives
      : validGame === 'catcher'
        ? GAME_BALANCE.catcher.lives
        : null;

  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(initialTime);
  const [lives, setLives] = useState<number | null>(initialLives);
  const [paused, setPaused] = useState(false);
  const [runId, setRunId] = useState(1);

  useEffect(() => {
    setScore(0);
    setTimeLeft(initialTime);
    setLives(initialLives);
    setPaused(false);
    setRunId((r) => r + 1);
  }, [validGame, initialTime, initialLives]);

  useEffect(() => {
    if (validGame && (!player.name || !player.group)) {
      navigate(`/nickname?next=/play/${validGame}`, { replace: true });
    }
  }, [validGame, player.name, player.group, navigate]);

  const finishGameWithScore = useCallback(
    async (finalScore: number) => {
      if (!validGame) return;
      const activeName = player.name || 'Гость';
      const submission = await submitScore({
        playerId: player.playerId,
        name: activeName,
        group: player.group,
        game: validGame,
        score: finalScore,
      });
      const fact = getRandomEcoFact();
      setLastGameResult({
        game: validGame,
        score: finalScore,
        isNewRecord: submission.isNewRecord,
        personalBest: submission.personalBest,
        rank: submission.rank,
        savedLocally: submission.savedLocally,
        fact: fact.text,
        details: submission.error,
      });
      playSound('gameover');
      navigate('/result');
    },
    [validGame, player, playSound, navigate],
  );

  const handleSortingHud = useCallback((hud: SortingHudSnapshot) => {
    setScore(hud.score);
    setLives(hud.lives);
    setTimeLeft(hud.timeLeftSec);
  }, []);

  const handleQuizHud = useCallback((hud: QuizHudSnapshot) => {
    setScore(hud.score);
    setTimeLeft(hud.timeLeftSec);
    setLives(null);
  }, []);

  const handleMemoryHud = useCallback((hud: MemoryHudSnapshot) => {
    setScore(hud.score);
    setTimeLeft(hud.timeLeftSec);
    setLives(null);
  }, []);

  const handleCatcherHud = useCallback((hud: CatcherHudSnapshot) => {
    setScore(hud.score);
    setLives(hud.lives);
    setTimeLeft(hud.timeLeftSec);
  }, []);

  const handleRestart = useCallback(() => {
    setScore(0);
    setTimeLeft(initialTime);
    setLives(initialLives);
    setPaused(false);
    setRunId((r) => r + 1);
  }, [initialTime, initialLives]);

  if (!validGame || !meta) {
    return (
      <Layout maxWidthClass="max-w-xl">
        <Card padding="lg" className="text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-ink-primary">Игра не найдена</h1>
          <Button onClick={() => navigate('/')}>{UI_TEXT.nav.home}</Button>
        </Card>
      </Layout>
    );
  }

  if (isDisabled) {
    return (
      <Layout maxWidthClass="max-w-xl">
        <Card padding="lg" className="text-center space-y-4">
          <GameCoverIllustration game={validGame} className="w-28 h-auto mx-auto" />
          <h1 className="text-2xl font-extrabold text-ink-primary">{meta.title}</h1>
          <p className="text-ink-secondary">{UI_TEXT.messages.gameDisabled}</p>
          <Button onClick={() => navigate('/')}>{UI_TEXT.nav.home}</Button>
        </Card>
      </Layout>
    );
  }

  const isSorting = validGame === 'sorting';

  return (
    <div className={isSorting ? 'h-[100dvh] eco-canvas-bg flex flex-col overflow-hidden' : ''}>
      {isSorting ? (
        <main className="relative z-10 flex-1 min-h-0 w-full max-w-4xl mx-auto px-2.5 sm:px-6 py-2.5 sm:py-4 flex flex-col gap-2.5 sm:gap-3">
          <Header
            title={meta.title}
            score={score}
            timeLeftSec={timeLeft}
            lives={lives}
            maxLives={GAME_BALANCE.sorting.lives}
            paused={paused}
            onTogglePause={() => {
              playSound('click');
              setPaused((p) => !p);
            }}
            onExit={() => {
              playSound('click');
              navigate('/');
            }}
          />

          <SortingGame
            key={runId}
            paused={paused}
            onPauseRequest={() => setPaused(true)}
            onHudChange={handleSortingHud}
            onGameOver={(finalScore) => void finishGameWithScore(finalScore)}
          />
        </main>
      ) : (
        <Layout hideTopBar maxWidthClass="max-w-4xl">
          <div className="space-y-4">
            <Header
              title={meta.title}
              score={score}
              timeLeftSec={timeLeft}
              lives={lives}
              maxLives={validGame === 'catcher' ? GAME_BALANCE.catcher.lives : undefined}
              paused={paused}
              onTogglePause={() => {
                playSound('click');
                setPaused((p) => !p);
              }}
              onExit={() => {
                playSound('click');
                navigate('/');
              }}
            />

            {validGame === 'quiz' && (
              <QuizGame
                key={runId}
                paused={paused}
                onPauseRequest={() => setPaused(true)}
                onHudChange={handleQuizHud}
                onGameOver={(finalScore) => void finishGameWithScore(finalScore)}
              />
            )}

            {validGame === 'memory' && (
              <MemoryGame
                key={runId}
                paused={paused}
                onPauseRequest={() => setPaused(true)}
                onHudChange={handleMemoryHud}
                onGameOver={(finalScore) => void finishGameWithScore(finalScore)}
              />
            )}

            {validGame === 'catcher' && (
              <CatcherGame
                key={runId}
                paused={paused}
                onPauseRequest={() => setPaused(true)}
                onHudChange={handleCatcherHud}
                onGameOver={(finalScore) => void finishGameWithScore(finalScore)}
              />
            )}
          </div>
        </Layout>
      )}

      <Modal open={paused} onClose={() => setPaused(false)} title="Пауза">
        <div className="space-y-4">
          <p className="text-ink-secondary">
            Игра на паузе. Таймер раунда и киоск-таймер остановлены.
          </p>
          <div className="flex flex-col gap-2.5">
            <Button fullWidth onClick={() => setPaused(false)}>
              <IconPlay size={18} />
              <span>{UI_TEXT.nav.resume}</span>
            </Button>
            <Button fullWidth variant="outline" onClick={handleRestart}>
              <IconRefresh size={18} />
              <span>{UI_TEXT.nav.restart}</span>
            </Button>
            <Button fullWidth variant="ghost" onClick={() => navigate('/')}>
              {UI_TEXT.nav.home}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
