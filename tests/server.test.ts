import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, describe, it } from 'node:test';
import {
  applyPlayerScore,
  buildAdminPlayersList,
  buildLeaderboardData,
  computePlayerRankInGame,
  computePlayerTotal,
  defaultServerConfig,
  validateScoreSubmission,
} from '../api/_lib/core.ts';
import { verifyAdminPin } from '../api/_lib/auth.ts';
import {
  GROUP_TOP_N,
  HARD_MAX_SCORE,
  REFERENCE_MAX_SCORE,
  normalizeScore,
} from '../shared/constants.ts';
import { normalizeGroup } from '../shared/group.ts';
import { validateGroup } from '../shared/profanity.ts';

const VALID_UUID_1 = '11111111-1111-4111-8111-111111111111';
const VALID_UUID_2 = '22222222-2222-4222-8222-222222222222';
const VALID_UUID_3 = '33333333-3333-4333-8333-333333333333';

function makeUuid(n: number): string {
  const hex = n.toString(16).padStart(12, '0');
  return `11111111-1111-4111-8111-${hex}`;
}

describe('Server validation & scoring logic', () => {
  it('validates UUID, required group (2-12, no profanity), name, game, and score range', () => {
    const valid = validateScoreSubmission({
      playerId: VALID_UUID_1,
      name: '  ЭкоГерой ',
      group: 'ic 21',
      game: 'sorting',
      score: 1200,
    });
    assert.equal(valid.ok, true);
    if (valid.ok) {
      assert.equal(valid.data.name, 'ЭкоГерой');
      assert.equal(valid.data.group, 'ИС-21');
    }

    // Empty group is now rejected (group is required)
    assert.equal(
      validateScoreSubmission({
        playerId: VALID_UUID_1,
        name: 'ЭкоГерой',
        group: '',
        game: 'sorting',
        score: 100,
      }).ok,
      false,
    );

    // Profanity in group is rejected
    assert.equal(validateGroup('fuck21').valid, false);
    assert.equal(validateGroup('А').valid, false);

    // Invalid UUID
    assert.equal(
      validateScoreSubmission({
        playerId: 'not-a-uuid',
        name: 'ЭкоГерой',
        group: 'ИС-21',
        game: 'sorting',
        score: 100,
      }).ok,
      false,
    );

    // Profanity in name
    assert.equal(
      validateScoreSubmission({
        playerId: VALID_UUID_1,
        name: 'fuck123',
        group: 'ИС-21',
        game: 'quiz',
        score: 100,
      }).ok,
      false,
    );

    // Group longer than 12 chars
    assert.equal(
      validateScoreSubmission({
        playerId: VALID_UUID_1,
        name: 'ЭкоГерой',
        group: 'ОЧЕНЬ-ДЛИННАЯ-ГРУППА',
        game: 'quiz',
        score: 100,
      }).ok,
      false,
    );

    // Non-integer or out-of-range score
    assert.equal(
      validateScoreSubmission({
        playerId: VALID_UUID_1,
        name: 'ЭкоГерой',
        group: 'ИС-21',
        game: 'memory',
        score: HARD_MAX_SCORE.memory + 1,
      }).ok,
      false,
    );
  });

  it('keeps maximum score per game and preserves locked group on existing playerId', () => {
    const first = applyPlayerScore(
      null,
      {
        playerId: VALID_UUID_1,
        name: 'Алиса',
        group: 'ИС-21',
        game: 'sorting',
        score: 1500,
      },
      1000,
    );
    assert.equal(first.isNewRecord, true);
    assert.equal(first.personalBest, 1500);
    assert.equal(first.record.playsCount, 1);

    // Lower score should NOT overwrite best, and group remains locked to original
    const second = applyPlayerScore(
      first.record,
      {
        playerId: VALID_UUID_1,
        name: 'Алиса М.',
        group: 'ИС-22',
        game: 'sorting',
        score: 900,
      },
      2000,
    );
    assert.equal(second.isNewRecord, false);
    assert.equal(second.personalBest, 1500);
    assert.equal(second.record.bests.sorting, 1500);
    assert.equal(second.record.name, 'Алиса М.');
    assert.equal(second.record.group, 'ИС-21');
    assert.equal(second.record.playsCount, 2);
  });

  it('computes normalized total score using REFERENCE_MAX_SCORE', () => {
    const bests = {
      sorting: REFERENCE_MAX_SCORE.sorting,
      memory: REFERENCE_MAX_SCORE.memory / 2,
      quiz: REFERENCE_MAX_SCORE.quiz,
    };
    const expected =
      normalizeScore('sorting', bests.sorting) +
      normalizeScore('memory', bests.memory) +
      normalizeScore('quiz', bests.quiz);
    assert.equal(expected, 2500);
    assert.equal(computePlayerTotal(bests), 2500);
  });

  it('builds group leaderboard using GROUP_TOP_N, tie-breakers, and excludes hidden players', () => {
    // 12 players in group А-11: 10 with 1000 pts, 2 with 500 pts -> top-10 = 10000
    const players = Array.from({ length: 12 }, (_, idx) => ({
      playerId: makeUuid(idx + 1),
      name: `Игрок ${idx + 1}`,
      group: normalizeGroup('а 11'),
      bests: { sorting: idx < 10 ? 2500 : 1250 }, // 1000 or 500 normalized
      playsCount: 1,
      updatedAt: 100 + idx,
    }));

    // Tie-breaker test: Б-11 has 2 players (1000+1000 = 2000), В-11 has 1 player (2000), А-22 has 2 players (2000)
    players.push(
      {
        playerId: VALID_UUID_1,
        name: 'Ти-1',
        group: 'Б-11',
        bests: { sorting: 2500 }, // 1000
        playsCount: 1,
        updatedAt: 200,
      },
      {
        playerId: VALID_UUID_2,
        name: 'Ти-2',
        group: 'Б-11',
        bests: { sorting: 2500 }, // 1000
        playsCount: 1,
        updatedAt: 201,
      },
      {
        playerId: VALID_UUID_3,
        name: 'Ти-3',
        group: 'В-11',
        bests: { sorting: 2500, memory: 1000 }, // 2000
        playsCount: 2,
        updatedAt: 202,
      },
      // Hidden player should be excluded
      {
        playerId: makeUuid(99),
        name: 'Скрытый',
        group: 'Г-99',
        bests: { sorting: 2500, catcher: 2500, memory: 1000, quiz: 2000 },
        playsCount: 4,
        updatedAt: 300,
      },
    );

    const config = {
      ...defaultServerConfig(),
      hiddenPlayers: [makeUuid(99)],
      competitionFinished: true,
    };

    const board = buildLeaderboardData(players, config, 'groups', 999);
    assert.equal(board.competitionFinished, true);
    assert.equal(board.groups.length, 3); // А-11, Б-11, В-11 (Г-99 excluded)

    assert.equal(board.groups[0].group, 'А-11');
    assert.equal(board.groups[0].playersCount, 12);
    if (GROUP_TOP_N === 10) {
      assert.equal(board.groups[0].totalScore, 10000);
      assert.equal(board.groups[0].countedPlayersCount, 10);
    }

    // Tie-breaker: Б-11 (2 players, 2000) ranks above В-11 (1 player, 2000)
    assert.equal(board.groups[1].group, 'Б-11');
    assert.equal(board.groups[2].group, 'В-11');

    assert.equal(computePlayerRankInGame(players, config.hiddenPlayers, makeUuid(99), 'sorting'), null);

    const adminList = buildAdminPlayersList(players, config);
    assert.equal(adminList.stats.playersCount, 16);
  });
});

describe('Admin PIN timing-safe verification', () => {
  const prevPin = process.env.ADMIN_PIN;

  afterEach(() => {
    if (prevPin === undefined) {
      delete process.env.ADMIN_PIN;
    } else {
      process.env.ADMIN_PIN = prevPin;
    }
  });

  it('verifies matching PIN and rejects empty/mismatched PIN', () => {
    process.env.ADMIN_PIN = 'secret-2026';
    assert.equal(verifyAdminPin('secret-2026'), true);
    assert.equal(verifyAdminPin('secret-2025'), false);
    assert.equal(verifyAdminPin(''), false);

    delete process.env.ADMIN_PIN;
    assert.equal(verifyAdminPin('secret-2026'), false);
  });
});

describe('Quiz questions.json structure', () => {
  it('contains >= 40 valid questions across all 7 categories with unique ids', () => {
    const raw = readFileSync(new URL('../src/data/questions.json', import.meta.url), 'utf8');
    const questions = JSON.parse(raw) as Array<{
      id: string;
      category: string;
      text: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }>;

    assert.ok(Array.isArray(questions));
    assert.ok(questions.length >= 40, `Expected >= 40 questions, got ${questions.length}`);

    const ids = new Set<string>();
    const categories = new Set<string>();

    for (const q of questions) {
      assert.ok(q.id && !ids.has(q.id), `Duplicate or empty id: ${q.id}`);
      ids.add(q.id);
      assert.ok(q.text.trim().length > 10);
      assert.ok(q.explanation.trim().length > 10);
      assert.ok(Array.isArray(q.options) && q.options.length === 4);
      assert.ok(q.options.every((o) => typeof o === 'string' && o.trim().length > 0));
      assert.ok(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4);
      categories.add(q.category);
    }

    for (const expectedCat of ['сортировка', 'вода', 'энергия', 'климат', 'животные', 'мифы', 'факты']) {
      assert.ok(categories.has(expectedCat), `Missing category: ${expectedCat}`);
    }
  });
});
