import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconArrowLeft, IconHelp, IconTrophy } from '../components/Icons';
import { GameCoverIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { GAME_IDS, GAME_THEME_STYLES, GAMES_META, UI_TEXT } from '../lib/constants';

export const Rules: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Layout maxWidthClass="max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-eco-500 to-teal-600 text-white flex items-center justify-center shadow-card shrink-0">
              <IconHelp size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">Как играть</h1>
              <p className="text-sm text-ink-secondary font-semibold">
                Правила четырёх мини-игр и расчёта рейтинга EcoArena
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate('/')}>
            <IconArrowLeft size={18} />
            <span>{UI_TEXT.nav.home}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {GAME_IDS.map((id) => {
            const meta = GAMES_META[id];
            const theme = GAME_THEME_STYLES[id];
            return (
              <Card key={id} className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <GameCoverIllustration game={id} className="w-20 h-16 rounded-xl shrink-0" />
                  <div>
                    <h2 className="text-lg font-extrabold text-ink-primary">{meta.title}</h2>
                    <span
                      className={`inline-flex mt-1 items-center rounded-pill border px-2.5 py-0.5 text-xs font-bold ${theme.badgeClass}`}
                    >
                      {meta.subtitle}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed">{meta.description}</p>
              </Card>
            );
          })}
        </div>

        <Card className="space-y-2">
          <h2 className="text-lg font-extrabold text-ink-primary">
            Сортировка мусора — подробнее
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            У тебя 120 секунд и 3 жизни. Перетаскивай предмет в нужный бак или нажимай клавиши 1–5
            (на телефоне можно просто нажать на бак — туда отправится самый нижний предмет). Серия
            верных ответов даёт множитель до ×5, а на 4-м уровне открывается 6-й бак «Опасные
            отходы» (клавиша 6).
          </p>
        </Card>

        <Card className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-sun-100 text-sun-800 flex items-center justify-center shrink-0">
            <IconTrophy size={22} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-ink-primary">Общий и командный зачёт</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              В общем рейтинге результаты всех четырёх игр приводятся к единой шкале (~1000 баллов
              за игру) и суммируются. Укажи учебную группу в профиле, чтобы баллы учитывались и в
              командном зачёте.
            </p>
          </div>
        </Card>
      </motion.div>
    </Layout>
  );
};
