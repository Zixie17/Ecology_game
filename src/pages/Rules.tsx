import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconArrowLeft, IconHelp, IconTrophy } from '../components/Icons';
import { GameCoverIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { GAME_IDS, GAME_THEME_STYLES, GAMES_META, GROUP_TOP_N, UI_TEXT } from '../lib/constants';

export const Rules: React.FC = () => {
  const navigate = useNavigate();

  const groupRuleText =
    GROUP_TOP_N > 0
      ? `Очки группы равны сумме общих результатов её лучших ${GROUP_TOP_N} участников. При равенстве очков выше группа с большим числом участников.`
      : 'Очки группы равны сумме общих результатов всех участников группы. При равенстве очков выше группа с большим числом участников.';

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
                Правила четырёх мини-игр и командного зачёта EcoArena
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="space-y-2">
            <h2 className="text-base font-extrabold text-ink-primary">Сортировка мусора</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              120 секунд и 3 жизни. Перетаскивай предметы в баки, нажимай 1–6 или тапай по баку.
              Серия верных ответов даёт множитель до ×5. С 4-го уровня открываются опасные отходы.
            </p>
          </Card>

          <Card className="space-y-2">
            <h2 className="text-base font-extrabold text-ink-primary">Эко-Мемори</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Выбери сетку (4×3, 4×4 или 6×4) и соединяй пары «предмет — его бак». Чем меньше
              ходов и секунд, тем ближе счёт к максимуму (1000 очков).
            </p>
          </Card>

          <Card className="space-y-2">
            <h2 className="text-base font-extrabold text-ink-primary">Эко-Викторина</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              10 случайных вопросов по 15 секунд на каждый. Верный ответ: 100 очков + бонус за
              скорость + бонус за серию. Можно отвечать касанием, мышью или клавишами 1–4.
            </p>
          </Card>

          <Card className="space-y-2">
            <h2 className="text-base font-extrabold text-ink-primary">Эко-Ловец</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              120 секунд и 3 жизни. Двигай корзину мышью, пальцем или клавишами ← → / A D. Лови
              полезные ресурсы, уклоняйся от мусора и собирай бонусы: магнит, щит и замедление.
            </p>
          </Card>
        </div>

        <Card className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-sun-100 text-sun-800 flex items-center justify-center shrink-0">
            <IconTrophy size={22} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-ink-primary">Общий и командный зачёт</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              В личном зачёте лучшие результаты игрока по каждой из 4 игр приводятся к единой шкале
              (~1000 баллов за игру) и суммируются. {groupRuleText}
            </p>
          </div>
        </Card>
      </motion.div>
    </Layout>
  );
};
