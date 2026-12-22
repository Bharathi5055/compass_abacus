/**
 * Unified challenge controller for:
 * - Level 1: Number Recognition (1-10)
 * - Level 2: Bead Navigation - Number Representation (1-20)
 * - Level 2 (Ch. 5): Basic Addition (two single-digit numbers)
 * - Level 2 (Ch. 6): Addition Master (harder sums up to 20)
 * - Level 3 (Ch. 7): The Column Challenge — Ones and Tens (two-column abacus, demos & practice)
 */
window.CompassAbacus = window.CompassAbacus || {};

window.CompassAbacus.Challenge = (function () {
  const TOTAL_QUESTIONS = 10;

  const NUMBER_WORDS = {
    1: 'One',
    2: 'Two',
    3: 'Three',
    4: 'Four',
    5: 'Five',
    6: 'Six',
    7: 'Seven',
    8: 'Eight',
    9: 'Nine',
    10: 'Ten',
    11: 'Eleven',
    12: 'Twelve',
    13: 'Thirteen',
    14: 'Fourteen',
    15: 'Fifteen',
    16: 'Sixteen',
    17: 'Seventeen',
    18: 'Eighteen',
    19: 'Nineteen',
    20: 'Twenty',
  };

  const PRAISE_PHRASES = [
    'Brilliant sailing!',
    'Spot on, Navigator!',
    'Smooth waters!',
    'Captain-level math!',
    'Right on course!',
  ];

  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function toNumberQuestion(n) {
    return {
      kind: 'number',
      target: n,
      display: String(n),
      subtext: NUMBER_WORDS[n] || '',
      badgeLabel: String(n),
    };
  }

  function buildLevel1Questions() {
    return shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(toNumberQuestion);
  }

  function buildLevel2GradualQuestions() {
    const warmUpPool = shuffleArray([3, 4, 5, 6, 7, 8, 9]);
    const q1 = warmUpPool[0];
    const q2 = 10;

    const q3 = shuffleArray([11, 12, 13])[0];
    const q4 = shuffleArray([14, 15])[0];

    const remainingTeens = shuffleArray(
      [11, 12, 13, 14, 15, 16, 17, 18, 19].filter((n) => n !== q3 && n !== q4)
    ).slice(0, 5);

    return [q1, q2, q3, q4, ...remainingTeens, 20].map(toNumberQuestion);
  }

  function toAdditionQuestion(terms, subtext = 'Find the Sum') {
    const sum = terms.reduce((acc, val) => acc + val, 0);
    const expr = terms.join(' + ');
    return {
      kind: 'addition',
      terms: [...terms],
      target: sum,
      display: expr,
      subtext,
      badgeLabel: `${terms.join('+')}=${sum}`,
    };
  }

  function buildAdditionQuestions() {
    const singleSums = [];
    const tenSums = [];
    const teenSums = [];

    // Generate all unique unordered single-digit combinations (1..9 + 1..9)
    for (let a = 1; a <= 9; a += 1) {
      for (let b = a; b <= 9; b += 1) {
        const flip = Math.random() < 0.5;
        const left = flip ? b : a;
        const right = flip ? a : b;
        const pair = toAdditionQuestion([left, right]);

        if (pair.target <= 9) singleSums.push(pair);
        else if (pair.target === 10) tenSums.push(pair);
        else teenSums.push(pair);
      }
    }

    const picked = [
      ...shuffleArray(singleSums).slice(0, 4),
      ...shuffleArray(tenSums).slice(0, 2),
      ...shuffleArray(teenSums).slice(0, 4),
    ];

    return shuffleArray(picked);
  }

  function buildAdditionMasterQuestions() {
    // 1. Bridging single-digit sums (12..18, both addends >= 5)
    const bridgingPairs = [];
    for (let a = 5; a <= 9; a += 1) {
      for (let b = a; b <= 9; b += 1) {
        if (a + b >= 12 && a + b <= 18) {
          const flip = Math.random() < 0.5;
          bridgingPairs.push(
            toAdditionQuestion(flip ? [b, a] : [a, b], 'Bridge Through 10')
          );
        }
      }
    }

    // 2. Two-digit + single-digit sums up to 20 (10..18 + 1..9 <= 20)
    const teenPairs = [];
    for (let a = 10; a <= 18; a += 1) {
      for (let b = 2; b <= 9; b += 1) {
        if (a + b <= 20) {
          const flip = Math.random() < 0.35;
          teenPairs.push(
            toAdditionQuestion(flip ? [b, a] : [a, b], 'Sum Up to 20')
          );
        }
      }
    }

    // 3. Three-addend relay sums up to 20 (12..20)
    const triplePool = [
      [4, 5, 6],
      [6, 7, 3],
      [5, 6, 8],
      [7, 4, 6],
      [8, 5, 7],
      [9, 4, 5],
      [6, 8, 6],
      [3, 9, 7],
    ];
    const triples = shuffleArray(triplePool)
      .slice(0, 2)
      .map((terms) => toAdditionQuestion(shuffleArray(terms), 'Triple Addend Sum'));

    return [
      ...shuffleArray(bridgingPairs).slice(0, 4),
      ...shuffleArray(teenPairs).slice(0, 4),
      ...triples,
    ];
  }

  const COLUMN_DEMOS = [
    {
      title: 'Demo 1 of 4 \u2022 One Bead, Different Column',
      prompt:
        'Move 1 bead on the Ones rod vs. 1 bead on the Tens rod. Same 1 bead, 10\u00d7 bigger value in the Tens column!',
      examples: [
        { label: 'Show 1 (1 One)', value: 1 },
        { label: 'Show 10 (1 Ten)', value: 10 },
      ],
      defaultValue: 10,
    },
    {
      title: 'Demo 2 of 4 \u2022 Swapped Digits (24 vs 42)',
      prompt:
        'Order matters! Compare 24 (2 Tens + 4 Ones) with 42 (4 Tens + 2 Ones) on the two-column abacus.',
      examples: [
        { label: 'Show 24', value: 24 },
        { label: 'Show 42', value: 42 },
      ],
      defaultValue: 24,
    },
    {
      title: 'Demo 3 of 4 \u2022 Zero Holds the Ones Place',
      prompt:
        'When the Ones column has 0 beads, the Tens beads still count by tens! Compare 3 with 30.',
      examples: [
        { label: 'Show 3 (0 Tens)', value: 3 },
        { label: 'Show 30 (0 Ones)', value: 30 },
      ],
      defaultValue: 30,
    },
    {
      title: 'Demo 4 of 4 \u2022 Two-Column Limit (Up to 99)',
      prompt:
        'Slide beads on both columns yourself! Try 56 or fill all 9 beads on both rods to reach 99.',
      examples: [
        { label: 'Show 56', value: 56 },
        { label: 'Show 99 (Max)', value: 99 },
      ],
      defaultValue: 56,
    },
  ];

  function buildColumnPracticeQuestions() {
    // Mix swapped digit pairs, zero-placeholder tens, and 2-digit place-value builds (10..99)
    const swappedPairs = shuffleArray([
      [14, 41],
      [25, 52],
      [36, 63],
      [27, 72],
    ]);
    const zeroTens = shuffleArray([20, 40, 60, 70, 80, 90]).slice(0, 2);
    const generalPool = shuffleArray([18, 29, 34, 47, 58, 65, 74, 83, 95]);

    const rawTargets = [
      swappedPairs[0][0],
      swappedPairs[0][1],
      zeroTens[0],
      generalPool[0],
      swappedPairs[1][0],
      swappedPairs[1][1],
      zeroTens[1],
      generalPool[1],
      generalPool[2],
      generalPool[3],
    ];

    const uniqueTargets = [];
    const seen = new Set();
    for (const num of rawTargets) {
      if (!seen.has(num)) {
        seen.add(num);
        uniqueTargets.push(num);
      }
    }
    for (const fallback of generalPool) {
      if (uniqueTargets.length >= TOTAL_QUESTIONS) break;
      if (!seen.has(fallback)) {
        seen.add(fallback);
        uniqueTargets.push(fallback);
      }
    }

    return uniqueTargets.map((n, idx) => {
      const tens = Math.floor(n / 10);
      const ones = n % 10;
      const askByColumns = idx % 2 === 1;
      return {
        kind: 'columns',
        target: n,
        display: askByColumns ? `${tens}T + ${ones}O` : String(n),
        subtext: askByColumns
          ? `${tens} Tens & ${ones} Ones`
          : `Build ${tens} Tens, ${ones} Ones`,
        badgeLabel: `${n} (${tens}T ${ones}O)`,
      };
    });
  }

  function buildTwoDigitAdditionQuestions() {
    const noCarryPool = [];
    const carryPool = [];

    for (let a = 11; a <= 78; a += 1) {
      for (let b = 11; b <= 78; b += 1) {
        if (a > b) continue;
        const sum = a + b;
        if (sum > 99) continue;

        const aOnes = a % 10;
        const bOnes = b % 10;
        if (aOnes === 0 || bOnes === 0) continue;

        const flip = Math.random() < 0.5;
        const left = flip ? b : a;
        const right = flip ? a : b;
        const hasCarry = aOnes + bOnes >= 10;

        const q = {
          kind: 'twoDigitAdd',
          terms: [left, right],
          target: sum,
          display: `${left} + ${right}`,
          subtext: hasCarry ? 'Regroup 10 Ones \u2192 1 Ten' : 'Add Ones & Tens',
          hasCarry,
          badgeLabel: `${left}+${right}=${sum}`,
        };

        if (hasCarry) carryPool.push(q);
        else noCarryPool.push(q);
      }
    }

    const picked = [];
    const usedSums = new Set();

    const pickDistinct = (pool, count) => {
      let added = 0;
      for (const item of shuffleArray(pool)) {
        if (added >= count) break;
        if (!usedSums.has(item.target)) {
          usedSums.add(item.target);
          picked.push(item);
          added += 1;
        }
      }
    };

    // Start gradually with 6 non-carrying two-digit sums, then 4 carrying two-digit sums
    pickDistinct(noCarryPool, 6);
    pickDistinct(carryPool, 4);

    return picked;
  }

  function buildColumnAccuracyQuestions() {
    const noCarryPool = [];
    const carryPool = [];

    for (let a = 12; a <= 77; a += 1) {
      for (let b = 12; b <= 77; b += 1) {
        if (a > b) continue;
        const sum = a + b;
        if (sum > 99 || sum % 10 === 0) continue;

        const aOnes = a % 10;
        const bOnes = b % 10;
        if (aOnes === 0 || bOnes === 0) continue;

        const flip = Math.random() < 0.5;
        const left = flip ? b : a;
        const right = flip ? a : b;
        const hasCarry = aOnes + bOnes >= 10;

        const q = {
          kind: 'columnAccuracy',
          terms: [left, right],
          target: sum,
          display: `${left} + ${right}`,
          subtext: 'Verify Both Columns',
          hasCarry,
          badgeLabel: `${left}+${right}=${sum}`,
        };

        if (hasCarry) carryPool.push(q);
        else noCarryPool.push(q);
      }
    }

    const picked = [];
    const usedSums = new Set();

    const pickDistinct = (pool, count) => {
      let added = 0;
      for (const item of shuffleArray(pool)) {
        if (added >= count) break;
        if (!usedSums.has(item.target)) {
          usedSums.add(item.target);
          picked.push(item);
          added += 1;
        }
      }
    };

    pickDistinct(noCarryPool, 5);
    pickDistinct(carryPool, 5);

    return shuffleArray(picked);
  }

  function toSubtractionQuestion(a, b, stage, stageLabel) {
    const diff = a - b;
    return {
      kind: 'subtraction',
      terms: [a, b],
      target: diff,
      display: `${a} \u2212 ${b}`,
      subtext: `Start at ${a}, Take ${b}`,
      stage,
      stageLabel,
      badgeLabel: `${a}-${b}=${diff}`,
    };
  }

  function buildSubtractionBasicsQuestions() {
    // 10 gradually harder subtraction questions:
    // Q1-Q3: Simple Ones subtraction (a <= 9, b <= 4)
    const tier1 = shuffleArray([
      [5, 2],
      [6, 2],
      [7, 3],
      [8, 3],
      [9, 4],
      [6, 3],
    ]).slice(0, 3);

    // Q4-Q5: Larger Ones subtraction (a in 7..9, b in 4..6)
    const tier2 = shuffleArray([
      [8, 5],
      [9, 5],
      [9, 6],
      [8, 4],
      [7, 4],
    ]).slice(0, 2);

    // Q6-Q7: Teen subtraction without borrowing (12..19 - 2..7, aOnes > b)
    const tier3 = shuffleArray([
      [14, 3],
      [16, 4],
      [18, 5],
      [17, 3],
      [19, 6],
    ]).slice(0, 2);

    // Q8-Q9: Subtract from 10 / borrow across 10 (10..15 - 4..7, aOnes < b)
    const tier4 = shuffleArray([
      [10, 4],
      [10, 6],
      [12, 5],
      [13, 6],
      [14, 7],
    ]).slice(0, 2);

    // Q10: Storm Squall Capstone (16..20 - 7..9)
    const tier5 = shuffleArray([
      [16, 8],
      [17, 9],
      [18, 9],
      [20, 7],
      [20, 8],
    ]).slice(0, 1);

    return [
      ...tier1.map(([a, b]) => toSubtractionQuestion(a, b, 1, 'Stage 1 \u2022 Calm Ones Takeaway')),
      ...tier2.map(([a, b]) => toSubtractionQuestion(a, b, 2, 'Stage 2 \u2022 Deeper Ones Takeaway')),
      ...tier3.map(([a, b]) => toSubtractionQuestion(a, b, 3, 'Stage 3 \u2022 Teen Subtraction')),
      ...tier4.map(([a, b]) => toSubtractionQuestion(a, b, 4, 'Stage 4 \u2022 Crossing Ten')),
      ...tier5.map(([a, b]) => toSubtractionQuestion(a, b, 5, 'Stage 5 \u2022 Storm Squall Capstone')),
    ];
  }

  function buildTwoDigitSubtractionQuestions() {
    const directPool = [];
    const borrowPool = [];

    for (let a = 24; a <= 98; a += 1) {
      for (let b = 11; b <= a - 11; b += 1) {
        const aOnes = a % 10;
        const bOnes = b % 10;
        if (aOnes === 0 || bOnes === 0) continue;

        const diff = a - b;
        if (diff < 10) continue;

        const needsBorrow = aOnes < bOnes;
        const q = {
          kind: 'twoDigitSub',
          terms: [a, b],
          target: diff,
          display: `${a} \u2212 ${b}`,
          subtext: needsBorrow ? 'Borrow 1 Ten \u2192 10 Ones' : 'Subtract Ones & Tens',
          needsBorrow,
          badgeLabel: `${a}-${b}=${diff}`,
        };

        if (needsBorrow) borrowPool.push(q);
        else directPool.push(q);
      }
    }

    const picked = [];
    const usedDiffs = new Set();

    const pickDistinct = (pool, count) => {
      let added = 0;
      for (const item of shuffleArray(pool)) {
        if (added >= count) break;
        if (!usedDiffs.has(item.target)) {
          usedDiffs.add(item.target);
          picked.push(item);
          added += 1;
        }
      }
    };

    // Start with 6 direct two-digit subtractions, then 4 borrowing two-digit subtractions
    pickDistinct(directPool, 6);
    pickDistinct(borrowPool, 4);

    return picked;
  }

  function buildDeclinationStormQuestions() {
    const addSamples = shuffleArray([
      [24, 15],
      [33, 25],
      [42, 16],
      [28, 17],
      [36, 28],
      [45, 19],
    ]).slice(0, 3);

    const subSamples = shuffleArray([
      [58, 24],
      [76, 32],
      [64, 29],
      [53, 18],
      [81, 36],
      [47, 19],
    ]).slice(0, 3);

    const comboSamples = shuffleArray([
      { terms: [24, 13, 11], ops: ['+', '-'] },
      { terms: [45, 12, 14], ops: ['-', '+'] },
      { terms: [36, 15, 20], ops: ['+', '-'] },
      { terms: [52, 18, 12], ops: ['-', '+'] },
      { terms: [29, 14, 13], ops: ['+', '-'] },
      { terms: [61, 25, 11], ops: ['-', '+'] },
    ]).slice(0, 4);

    const toStormAdd = ([a, b]) => {
      const target = a + b;
      return {
        kind: 'stormMix',
        opKind: 'add',
        terms: [a, b],
        ops: ['+'],
        target,
        display: `${a} + ${b}`,
        subtext: 'Storm Add',
        badgeLabel: `${a}+${b}=${target}`,
      };
    };

    const toStormSub = ([a, b]) => {
      const target = a - b;
      return {
        kind: 'stormMix',
        opKind: 'sub',
        terms: [a, b],
        ops: ['-'],
        target,
        display: `${a} \u2212 ${b}`,
        subtext: 'Storm Subtract',
        badgeLabel: `${a}-${b}=${target}`,
      };
    };

    const toStormCombo = ({ terms, ops }) => {
      const [n1, n2, n3] = terms;
      const mid = ops[0] === '+' ? n1 + n2 : n1 - n2;
      const target = ops[1] === '+' ? mid + n3 : mid - n3;
      const sym1 = ops[0] === '+' ? '+' : '\u2212';
      const sym2 = ops[1] === '+' ? '+' : '\u2212';
      return {
        kind: 'stormMix',
        opKind: 'combo',
        terms: [n1, n2, n3],
        ops,
        target,
        display: `${n1} ${sym1} ${n2} ${sym2} ${n3}`,
        subtext: 'Add & Subtract',
        badgeLabel: `${n1}${ops[0]}${n2}${ops[1]}${n3}=${target}`,
      };
    };

    return [
      toStormAdd(addSamples[0]),
      toStormSub(subSamples[0]),
      toStormAdd(addSamples[1]),
      toStormSub(subSamples[1]),
      toStormCombo(comboSamples[0]),
      toStormAdd(addSamples[2]),
      toStormCombo(comboSamples[1]),
      toStormSub(subSamples[2]),
      toStormCombo(comboSamples[2]),
      toStormCombo(comboSamples[3]),
    ];
  }

  function buildThreeNumberAdditionQuestions() {
    const toThreeAdd = ([a, b, c], tier, tierLabel) => {
      const target = a + b + c;
      return {
        kind: 'threeNumAdd',
        terms: [a, b, c],
        target,
        tier,
        tierLabel,
        display: `${a} + ${b} + ${c}`,
        subtext: `Tier ${tier} \u2022 3-Number Sum`,
        badgeLabel: `${a}+${b}+${c}=${target}`,
      };
    };

    // Q1-Q3: Tier 1 (Three single-digit numbers, sums 10-24)
    const tier1 = shuffleArray([
      [3, 4, 5],
      [6, 2, 7],
      [4, 8, 3],
      [5, 6, 4],
      [7, 5, 6],
      [8, 4, 9],
    ]).slice(0, 3);

    // Q4-Q6: Tier 2 (Mixed single & two-digit triplets, sums 25-58)
    const tier2 = shuffleArray([
      [12, 7, 8],
      [16, 9, 7],
      [23, 8, 6],
      [18, 14, 7],
      [25, 13, 9],
      [27, 15, 8],
    ]).slice(0, 3);

    // Q7-Q8: Tier 3 (Three two-digit numbers within 99, sums 55-98)
    const tier3 = shuffleArray([
      [24, 15, 18],
      [31, 22, 19],
      [28, 25, 24],
      [34, 27, 26],
      [37, 29, 25],
    ]).slice(0, 2);

    // Q9-Q10: Tier 4 (Declination Shift into Hundreds! 3-column sums 110-230)
    const tier4 = shuffleArray([
      [45, 38, 32],
      [54, 42, 36],
      [64, 58, 49],
      [72, 46, 38],
      [68, 57, 46],
    ]).slice(0, 2);

    return [
      ...tier1.map((t) => toThreeAdd(t, 1, 'Tier 1 \u2022 Single-Digit Triplets')),
      ...tier2.map((t) => toThreeAdd(t, 2, 'Tier 2 \u2022 Mixed Two-Digit Triplets')),
      ...tier3.map((t) => toThreeAdd(t, 3, 'Tier 3 \u2022 Two-Digit Sums')),
      ...tier4.map((t) => toThreeAdd(t, 4, 'Tier 4 \u2022 Shift Into Hundreds')),
    ];
  }

  const LEVEL_CONFIGS = {
    '1': {
      badge: 'Level 1 \u2022 The First Voyage',
      kicker: 'Number Recognition \u2022 1 to 10',
      title: 'Match the Target Number',
      instructionHtml:
        'Click or drag the beads up into the active deck to match the number shown. Use <strong>Ones</strong> for 1\u20139, and <strong>1 Tens bead</strong> for 10!',
      masteryTitle: 'Numbers 1\u201310 Log',
      completionTitle: 'Harbour Mastered',
      completionBanner: 'Level 1 Complete!',
      nextLevelKey: '2',
      nextLevelLabel: 'Next: Level 2 (1\u201320) \u2192',
      usesVisualHints: false,
      buildQuestions: buildLevel1Questions,
    },
    '2': {
      badge: 'Level 2 \u2022 Bead Navigation',
      kicker: 'Number Representation \u2022 1 to 20',
      title: 'Represent Numbers 1 to 20',
      instructionHtml:
        'Combine <strong>Tens</strong> and <strong>Ones</strong> beads to represent numbers up to 20. Follow the gradual place-value guide below!',
      masteryTitle: 'Level 2 Challenges (1\u201320)',
      completionTitle: 'Bead Navigation Mastered',
      completionBanner: 'Level 2 Complete!',
      nextLevelKey: 'addition',
      nextLevelLabel: 'Next: Basic Addition \u2192',
      usesVisualHints: true,
      buildQuestions: buildLevel2GradualQuestions,
    },
    addition: {
      badge: 'Level 2 \u2022 Basic Addition',
      kicker: 'Basic Addition \u2022 Single-Digit Sums',
      title: 'Add Two Numbers on the Abacus',
      instructionHtml:
        'Add the two single-digit numbers together, then move the matching <strong>Tens</strong> and <strong>Ones</strong> beads up to show their sum!',
      masteryTitle: 'Addition Combinations Log',
      completionTitle: 'Addition Voyage Mastered',
      completionBanner: 'Basic Addition Complete!',
      nextLevelKey: 'master',
      nextLevelLabel: 'Next: Addition Master \u2192',
      usesVisualHints: true,
      buildQuestions: buildAdditionQuestions,
    },
    master: {
      badge: 'Level 2 \u2022 Addition Master',
      kicker: 'Addition Master \u2022 Harder Sums Up to 20',
      title: 'Master Sums Up to 20',
      instructionHtml:
        'Tackle bridging sums, teen equations, and triple addends up to 20. Move the <strong>Tens</strong> and <strong>Ones</strong> beads to calculate each answer!',
      masteryTitle: 'Addition Master Log',
      completionTitle: 'Addition Master Crowned',
      completionBanner: 'Level 2 Phase Complete!',
      nextLevelKey: 'columns',
      nextLevelLabel: 'Next: Level 3 (Ones & Tens) \u2192',
      usesVisualHints: true,
      twoColumn: false,
      buildQuestions: buildAdditionMasterQuestions,
    },
    columns: {
      badge: 'Level 3 \u2022 The Column Challenge',
      kicker: 'Phase 7 \u2022 Ones & Tens Place Values',
      title: 'Two-Column Place Values',
      instructionHtml:
        'See how the <strong>Tens</strong> column (&times;10) and <strong>Ones</strong> column (&times;1) give each bead a different value on a two-column abacus.',
      masteryTitle: 'Ones & Tens Column Log',
      completionTitle: 'Ones & Tens Mastered',
      completionBanner: 'Level 3 Phase 7 Complete!',
      nextLevelKey: 'twoDigitAdd',
      nextLevelLabel: 'Next: Two-Digit Addition \u2192',
      usesVisualHints: true,
      twoColumn: true,
      buildQuestions: buildColumnPracticeQuestions,
    },
    twoDigitAdd: {
      badge: 'Level 3 \u2022 Two-Digit Addition',
      kicker: 'Phase 8 \u2022 Two-Digit Column Addition',
      title: 'Add Two-Digit Numbers',
      instructionHtml:
        'Use the <strong>Tens</strong> and <strong>Ones</strong> columns to calculate each two-digit sum! Load the first number or slide beads up directly.',
      masteryTitle: 'Two-Digit Addition Log',
      completionTitle: 'Two-Digit Addition Mastered',
      completionBanner: 'Level 3 Phase 8 Complete!',
      nextLevelKey: 'columnAccuracy',
      nextLevelLabel: 'Next: Column Accuracy \u2192',
      usesVisualHints: true,
      twoColumn: true,
      buildQuestions: buildTwoDigitAdditionQuestions,
    },
    columnAccuracy: {
      badge: 'Level 3 \u2022 Column Accuracy',
      kicker: 'Phase 9 \u2022 Accurate Column Calculations',
      title: 'Verify Ones & Tens Columns',
      instructionHtml:
        'Calculate each two-digit sum and position beads accurately in <strong>both the Tens and Ones columns</strong> before submitting!',
      masteryTitle: 'Column Accuracy Log',
      completionTitle: 'Column Accuracy Mastered',
      completionBanner: 'Level 3 Phase 9 Complete!',
      nextLevelKey: 'subtractionBasics',
      nextLevelLabel: 'Next: Level 4 (Subtraction) \u2192',
      usesVisualHints: true,
      twoColumn: true,
      buildQuestions: buildColumnAccuracyQuestions,
    },
    subtractionBasics: {
      badge: 'Level 4 \u2022 Storm Approaching',
      kicker: 'Phase 10 \u2022 Subtraction Basics',
      title: 'Subtract Using Abacus Beads',
      instructionHtml:
        'The starting number is loaded on the beads. Slide beads <strong>DOWN</strong> out of the active deck to subtract the second number!',
      masteryTitle: 'Subtraction Basics Log',
      completionTitle: 'Storm Weathered',
      completionBanner: 'Level 4 Phase 10 Complete!',
      nextLevelKey: 'subtractionChallenge',
      nextLevelLabel: 'Next: 2-Digit Subtraction \u2192',
      usesVisualHints: true,
      twoColumn: true,
      stormTheme: true,
      buildQuestions: buildSubtractionBasicsQuestions,
    },
    subtractionChallenge: {
      badge: 'Level 4 \u2022 Subtraction Challenge',
      kicker: 'Phase 11 \u2022 Two-Digit Subtraction',
      title: 'Two-Digit Column Subtraction',
      instructionHtml:
        'Use the <strong>Tens</strong> and <strong>Ones</strong> columns to subtract two-digit numbers! Follow the interactive 3-step guide below.',
      masteryTitle: 'Two-Digit Subtraction Log',
      completionTitle: 'Subtraction Challenge Mastered',
      completionBanner: 'Level 4 Phase 11 Complete!',
      nextLevelKey: 'declinationStorm',
      nextLevelLabel: 'Next: First Declination Storm \u2192',
      usesVisualHints: true,
      twoColumn: true,
      stormTheme: true,
      buildQuestions: buildTwoDigitSubtractionQuestions,
    },
    declinationStorm: {
      badge: 'Level 4 \u2022 First Declination Storm',
      kicker: 'Phase 12 \u2022 Combined Add & Subtract',
      title: 'Navigate the Declination Storm',
      instructionHtml:
        'Solve mixed <strong>addition and subtraction</strong> calculations on the two columns while keeping the <strong>Central Pressure Gauge</strong> steady!',
      masteryTitle: 'Declination Storm Log',
      completionTitle: 'Declination Storm Conquered',
      completionBanner: 'Level 4 Complete!',
      nextLevelKey: 'threeNumberAdd',
      nextLevelLabel: 'Next: Level 5 (3-Number Add) \u2192',
      usesVisualHints: true,
      twoColumn: true,
      stormTheme: true,
      declinationStorm: true,
      buildQuestions: buildDeclinationStormQuestions,
    },
    threeNumberAdd: {
      badge: 'Level 5 \u2022 Declination Shift',
      kicker: 'Phase 13 \u2022 Three-Number Addition',
      title: 'Add Three Numbers on the Abacus',
      instructionHtml:
        'Calculate the total of all three numbers using the <strong>Hundreds</strong>, <strong>Tens</strong>, and <strong>Ones</strong> beads with live progress feedback!',
      masteryTitle: 'Three-Number Addition Log',
      completionTitle: 'Declination Shift Mastered',
      completionBanner: 'Level 5 Phase 13 Complete!',
      nextLevelKey: null,
      nextLevelLabel: '',
      usesVisualHints: true,
      twoColumn: false,
      buildQuestions: buildThreeNumberAdditionQuestions,
    },
  };

  const state = {
    level: '1',
    mode: 'challenge', // 'challenge' | 'explore'
    columnActivity: 'demo', // 'demo' | 'practice' (used when level === 'columns')
    demoIndex: 0,
    subGuideStep: 1,
    pressure: 85,
    pressureTimerId: null,
    questions: [],
    currentIndex: 0,
    score: 0,
    firstTryCount: 0,
    totalMistakes: 0,
    attemptsOnCurrent: 0,
    currentSolved: false,
    hintExpanded: false,
    results: [],
    completed: false,
  };

  const els = {};

  function normalizeLevelKey(level) {
    const key = String(level || '1');
    return LEVEL_CONFIGS[key] ? key : '1';
  }

  function cacheElements() {
    els.tabLevel1Mode = document.getElementById('tabLevel1Mode');
    els.tabLevel2Mode = document.getElementById('tabLevel2Mode');
    els.tabAdditionMode = document.getElementById('tabAdditionMode');
    els.tabMasterMode = document.getElementById('tabMasterMode');
    els.tabColumnsMode = document.getElementById('tabColumnsMode');
    els.tabTwoDigitAddMode = document.getElementById('tabTwoDigitAddMode');
    els.tabColAccuracyMode = document.getElementById('tabColAccuracyMode');
    els.tabSubBasicsMode = document.getElementById('tabSubBasicsMode');
    els.tabSubChallengeMode = document.getElementById('tabSubChallengeMode');
    els.tabDeclinationStormMode = document.getElementById('tabDeclinationStormMode');
    els.tabThreeNumberAddMode = document.getElementById('tabThreeNumberAddMode');
    els.tabExploreMode = document.getElementById('tabExploreMode');
    els.voyageBadge = document.getElementById('voyageBadge');
    els.topBarChartStatus = document.getElementById('topBarChartStatus');
    const voyageScreen = document.getElementById('voyageScreen');
    els.voyagePanel = voyageScreen ? voyageScreen.querySelector('.voyage-panel') : null;

    els.challengeHud = document.getElementById('challengeHud');
    els.challengeKicker = document.getElementById('challengeKicker');
    els.voyageHeading = document.getElementById('voyageHeading');
    els.challengeInstruction = document.getElementById('challengeInstruction');

    els.columnLessonBox = document.getElementById('columnLessonBox');
    els.btnColDemoTab = document.getElementById('btnColDemoTab');
    els.btnColPracticeTab = document.getElementById('btnColPracticeTab');
    els.liveExpandedText = document.getElementById('liveExpandedText');
    els.demoLiveTens = document.getElementById('demoLiveTens');
    els.demoLiveOnes = document.getElementById('demoLiveOnes');
    els.colDemoDeck = document.getElementById('colDemoDeck');
    els.demoStepBadge = document.getElementById('demoStepBadge');
    els.btnDemoPrev = document.getElementById('btnDemoPrev');
    els.btnDemoNext = document.getElementById('btnDemoNext');
    els.demoPromptText = document.getElementById('demoPromptText');
    els.demoExampleButtons = document.getElementById('demoExampleButtons');
    els.btnStartColPractice = document.getElementById('btnStartColPractice');

    els.twoDigitHelperBar = document.getElementById('twoDigitHelperBar');
    els.twoDigitStageTag = document.getElementById('twoDigitStageTag');
    els.twoDigitBreakdownText = document.getElementById('twoDigitBreakdownText');
    els.btnLoadFirstAddend = document.getElementById('btnLoadFirstAddend');

    els.columnAccuracyBar = document.getElementById('columnAccuracyBar');
    els.colStatusTens = document.getElementById('colStatusTens');
    els.colStatusOnes = document.getElementById('colStatusOnes');
    els.accuracyMistakeCount = document.getElementById('accuracyMistakeCount');

    els.subtractionHelperBar = document.getElementById('subtractionHelperBar');
    els.subtractionStageTag = document.getElementById('subtractionStageTag');
    els.subtractionBreakdownText = document.getElementById('subtractionBreakdownText');
    els.btnReloadMinuend = document.getElementById('btnReloadMinuend');

    els.subChallengeGuide = document.getElementById('subChallengeGuide');
    els.btnSubStep1 = document.getElementById('btnSubStep1');
    els.btnSubStep2 = document.getElementById('btnSubStep2');
    els.btnSubStep3 = document.getElementById('btnSubStep3');
    els.subGuideMessage = document.getElementById('subGuideMessage');

    els.pressureGaugePanel = document.getElementById('pressureGaugePanel');
    els.pressureGaugeNeedle = document.getElementById('pressureGaugeNeedle');
    els.pressureGaugeStatus = document.getElementById('pressureGaugeStatus');
    els.pressureBarFill = document.getElementById('pressureBarFill');
    els.pressureTipText = document.getElementById('pressureTipText');
    els.btnStormLoadStart = document.getElementById('btnStormLoadStart');

    els.threeNumLiveBar = document.getElementById('threeNumLiveBar');
    els.threeNumTermChips = document.getElementById('threeNumTermChips');
    els.threeNumLiveFeedback = document.getElementById('threeNumLiveFeedback');
    els.btnThreeNumLoadFirst = document.getElementById('btnThreeNumLoadFirst');

    els.visualHintBox = document.getElementById('visualHintBox');
    els.conceptStageBadge = document.getElementById('conceptStageBadge');
    els.btnToggleHint = document.getElementById('btnToggleHint');
    els.visualHintBody = document.getElementById('visualHintBody');
    els.visualHintText = document.getElementById('visualHintText');
    els.visualBeadDiagram = document.getElementById('visualBeadDiagram');
    els.goalPillHundreds = document.getElementById('goalPillHundreds');
    els.goalPillTens = document.getElementById('goalPillTens');
    els.goalPillOnes = document.getElementById('goalPillOnes');

    els.exploreIntro = document.getElementById('exploreIntro');
    els.workbenchContainer = document.getElementById('workbenchContainer');
    els.explorePresets = document.getElementById('explorePresets');
    els.completionView = document.getElementById('completionView');

    els.targetCard = document.getElementById('targetCard');
    els.targetNumberDisplay = document.getElementById('targetNumberDisplay');
    els.targetWordDisplay = document.getElementById('targetWordDisplay');
    els.questionCounter = document.getElementById('questionCounter');
    els.challengeProgressFill = document.getElementById('challengeProgressFill');
    els.scorePill = document.getElementById('scorePill');
    els.challengeScore = document.getElementById('challengeScore');
    els.challengeFeedback = document.getElementById('challengeFeedback');

    els.btnCheckAnswer = document.getElementById('btnCheckAnswer');
    els.btnNextQuestion = document.getElementById('btnNextQuestion');

    els.completionBanner = document.getElementById('completionBanner');
    els.completionHeading = document.getElementById('completionHeading');
    els.completionStars = document.getElementById('completionStars');
    els.completionSummary = document.getElementById('completionSummary');
    els.finalScoreValue = document.getElementById('finalScoreValue');
    els.finalAccuracyValue = document.getElementById('finalAccuracyValue');
    els.masteryTitle = document.getElementById('masteryTitle');
    els.masteryBadges = document.getElementById('masteryBadges');
    els.btnPlayAgain = document.getElementById('btnPlayAgain');
    els.btnNextLevel = document.getElementById('btnNextLevel');
    els.btnCompletionHome = document.getElementById('btnCompletionHome');
  }

  function hideFeedback() {
    if (!els.challengeFeedback) return;
    els.challengeFeedback.hidden = true;
    els.challengeFeedback.textContent = '';
    els.challengeFeedback.className = 'challenge-feedback';
  }

  function showFeedback(type, message) {
    if (!els.challengeFeedback) return;
    els.challengeFeedback.hidden = false;
    els.challengeFeedback.textContent = message;
    els.challengeFeedback.className = `challenge-feedback challenge-feedback--${type}`;
  }

  function clearRodGoalPills() {
    if (els.goalPillHundreds) els.goalPillHundreds.hidden = true;
    if (els.goalPillTens) els.goalPillTens.hidden = true;
    if (els.goalPillOnes) els.goalPillOnes.hidden = true;
  }

  function getConceptStageInfo(questionIndex, question) {
    const target = question.target;
    const hundredsNeed = Math.floor(target / 100);
    const tensNeed = Math.floor((target % 100) / 10);
    const onesNeed = target % 10;

    if (question.kind === 'threeNumAdd') {
      const [a, b, c] = question.terms;
      const partial = a + b;
      const parts = [];
      if (hundredsNeed > 0) {
        parts.push(`${hundredsNeed} Hundred${hundredsNeed > 1 ? 's' : ''} (${hundredsNeed * 100})`);
      }
      parts.push(`${tensNeed} Ten${tensNeed === 1 ? '' : 's'} (${tensNeed * 10})`);
      parts.push(`${onesNeed} One${onesNeed === 1 ? '' : 's'} (${onesNeed})`);
      return {
        stageLabel: question.tierLabel,
        autoShow: false,
        formula: `${a} + ${b} = ${partial}, then ${partial} + ${c} = ${target} (${parts.join(' + ')})`,
      };
    }

    if (question.kind === 'columns') {
      return {
        stageLabel: 'Two-Column Hint \u2022 Tens (\u00d710) + Ones (\u00d71)',
        autoShow: false,
        formula: `${target} = ${tensNeed} Ten${tensNeed === 1 ? '' : 's'} (${tensNeed * 10}) + ${onesNeed} One${onesNeed === 1 ? '' : 's'} (${onesNeed})`,
      };
    }

    if (question.kind === 'threeNumAdd') {
      if (currentValue === 0) {
        showFeedback(
          'hint',
          `Start adding! Click "Load ${question.terms[0]}" or slide beads up to add ${question.display}.`
        );
      } else if (expectedHundreds > 0 && counts.hundreds !== expectedHundreds) {
        showFeedback(
          'hint',
          `Shift into Hundreds! ${question.display} reaches ${target} (${expectedHundreds} Hundred${expectedHundreds > 1 ? 's' : ''}, ${expectedTens} Tens, ${expectedOnes} Ones).`
        );
      } else if (counts.tens !== expectedTens) {
        showFeedback(
          'hint',
          `Check Tens: you set ${currentValue}, but ${question.display} has ${expectedTens} Tens (${expectedTens * 10}) and ${expectedOnes} Ones.`
        );
      } else {
        showFeedback(
          'hint',
          `Almost there! Adjust the Ones column to ${expectedOnes} to reach ${target}.`
        );
      }
      return;
    }

    if (question.kind === 'stormMix') {
      const first = question.terms[0];
      if (question.opKind === 'combo') {
        const mid =
          question.ops[0] === '+'
            ? question.terms[0] + question.terms[1]
            : question.terms[0] - question.terms[1];
        const sym1 = question.ops[0] === '+' ? '+' : '\u2212';
        const sym2 = question.ops[1] === '+' ? '+' : '\u2212';
        return {
          stageLabel: 'Storm Hint \u2022 Step-by-Step Add & Subtract',
          autoShow: false,
          formula: `${first} ${sym1} ${question.terms[1]} = ${mid}, then ${mid} ${sym2} ${question.terms[2]} = ${target} (${tensNeed}T ${onesNeed}O)`,
        };
      }
      return {
        stageLabel: 'Storm Hint \u2022 Check Tens & Ones',
        autoShow: false,
        formula: `${question.display} = ${target} (${tensNeed} Tens + ${onesNeed} Ones)`,
      };
    }

    if (question.kind === 'twoDigitSub') {
      const [a, b] = question.terms;
      const aT = Math.floor(a / 10);
      const aO = a % 10;
      const bT = Math.floor(b / 10);
      const bO = b % 10;
      return {
        stageLabel: question.needsBorrow
          ? 'Borrowing Hint \u2022 Trade 1 Ten for 10 Ones'
          : 'Column Hint \u2022 Subtract Ones, Then Tens',
        autoShow: false,
        formula: question.needsBorrow
          ? `${a} (${aT - 1}T ${aO + 10}O) \u2212 ${b} (${bT}T ${bO}O) = ${tensNeed} Tens (${tensNeed * 10}) + ${onesNeed} Ones (${onesNeed}) = ${target}`
          : `${aT}\u2212${bT} Tens + ${aO}\u2212${bO} Ones = ${tensNeed} Tens (${tensNeed * 10}) + ${onesNeed} Ones (${onesNeed}) = ${target}`,
      };
    }

    if (question.kind === 'subtraction') {
      const [a, b] = question.terms;
      return {
        stageLabel: `${question.stageLabel} \u2022 Take Away ${b}`,
        autoShow: false,
        formula: `${a} \u2212 ${b} = ${target} (${tensNeed} Ten${tensNeed === 1 ? '' : 's'} + ${onesNeed} One${onesNeed === 1 ? '' : 's'})`,
      };
    }

    if (question.kind === 'twoDigitAdd' || question.kind === 'columnAccuracy') {
      const [a, b] = question.terms;
      const aT = Math.floor(a / 10);
      const aO = a % 10;
      const bT = Math.floor(b / 10);
      const bO = b % 10;
      return {
        stageLabel: question.hasCarry
          ? 'Regrouping Hint \u2022 Carry 10 Ones into 1 Ten'
          : 'Column Hint \u2022 Add Tens + Add Ones',
        autoShow: false,
        formula: `${aT + bT} Tens + ${aO + bO} Ones = ${tensNeed} Tens (${tensNeed * 10}) + ${onesNeed} Ones (${onesNeed}) = ${target}`,
      };
    }

    if (question.kind === 'addition') {
      const expr = question.terms.join(' + ');
      const placeFormula =
        tensNeed > 0
          ? `${expr} = ${target} (${tensNeed} Ten + ${onesNeed} One${onesNeed === 1 ? '' : 's'})`
          : `${expr} = ${target} (${onesNeed} One${onesNeed === 1 ? '' : 's'})`;
      return {
        stageLabel:
          state.level === 'master'
            ? 'Master Hint \u2022 Break Into Tens & Ones'
            : tensNeed > 0
              ? 'Addition Tip \u2022 Sum Bridges Into Tens'
              : 'Addition Tip \u2022 Count Total on Ones Rod',
        autoShow: false,
        formula: placeFormula,
      };
    }

    if (questionIndex === 0) {
      return {
        stageLabel: 'Step 1 \u2022 Warm-Up (Ones Rod)',
        autoShow: true,
        formula: `${target} = ${target} Ones`,
      };
    }
    if (questionIndex === 1) {
      return {
        stageLabel: 'Step 2 \u2022 Ten Bridge (Trade 10 Ones for 1 Ten)',
        autoShow: true,
        formula: '10 = 1 Ten + 0 Ones',
      };
    }
    if (questionIndex <= 3) {
      return {
        stageLabel: 'Step 3 \u2022 Building Teens (1 Ten + Ones)',
        autoShow: true,
        formula: `${target} = 1 Ten (10) + ${onesNeed} One${onesNeed === 1 ? '' : 's'}`,
      };
    }
    if (target === 20) {
      return {
        stageLabel: 'Step 5 \u2022 Double Tens Capstone',
        autoShow: false,
        formula: '20 = 2 Tens (20) + 0 Ones',
      };
    }
    return {
      stageLabel: 'Step 4 \u2022 Independent Bead Navigation',
      autoShow: false,
      formula: `${target} = 1 Ten (10) + ${onesNeed} One${onesNeed === 1 ? '' : 's'}`,
    };
  }

  function buildHintBeadGroup(count, type, label) {
    const group = document.createElement('span');
    group.className = 'hint-group';

    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      dot.className = `mini-bead mini-bead--${type}`;
      group.appendChild(dot);
    }

    const text = document.createElement('span');
    text.textContent = label;
    group.appendChild(text);
    return group;
  }

  function updateLivePlaceValueReadout() {
    if (!window.CompassAbacus.Abacus) return;
    const counts = window.CompassAbacus.Abacus.getCounts();
    const tensVal = counts.tens * 10;
    const onesVal = counts.ones;
    const total = tensVal + onesVal;

    if (els.demoLiveTens) {
      els.demoLiveTens.textContent = `${counts.tens} \u00d7 10 = ${tensVal}`;
    }
    if (els.demoLiveOnes) {
      els.demoLiveOnes.textContent = `${counts.ones} \u00d7 1 = ${onesVal}`;
    }
    if (els.liveExpandedText) {
      els.liveExpandedText.textContent = `${total} = ${counts.tens} Ten${counts.tens === 1 ? '' : 's'} (${tensVal}) + ${counts.ones} One${counts.ones === 1 ? '' : 's'} (${onesVal})`;
    }
  }

  function renderColumnDemo() {
    const demo = COLUMN_DEMOS[state.demoIndex] || COLUMN_DEMOS[0];
    if (els.demoStepBadge) els.demoStepBadge.textContent = demo.title;
    if (els.demoPromptText) els.demoPromptText.textContent = demo.prompt;

    if (els.btnDemoPrev) els.btnDemoPrev.disabled = state.demoIndex === 0;
    if (els.btnDemoNext) els.btnDemoNext.disabled = state.demoIndex >= COLUMN_DEMOS.length - 1;

    if (els.demoExampleButtons) {
      els.demoExampleButtons.innerHTML = '';
      demo.examples.forEach((example) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.textContent = example.label;
        btn.addEventListener('click', () => {
          window.CompassAbacus.Audio.playChime(659.25, 0.14);
          window.CompassAbacus.Abacus.setValue(example.value);
        });
        els.demoExampleButtons.appendChild(btn);
      });
    }
  }

  function renderColumnLessonUI() {
    const isColumnLevel =
      state.mode === 'challenge' && state.level === 'columns' && !state.completed;

    if (!els.columnLessonBox) return;
    els.columnLessonBox.hidden = !isColumnLevel;
    if (!isColumnLevel) return;

    const isDemo = state.columnActivity === 'demo';
    if (els.btnColDemoTab) {
      els.btnColDemoTab.classList.toggle('is-active', isDemo);
      els.btnColDemoTab.setAttribute('aria-selected', String(isDemo));
    }
    if (els.btnColPracticeTab) {
      els.btnColPracticeTab.classList.toggle('is-active', !isDemo);
      els.btnColPracticeTab.setAttribute('aria-selected', String(!isDemo));
    }
    if (els.colDemoDeck) {
      els.colDemoDeck.hidden = !isDemo;
    }

    if (isDemo) {
      renderColumnDemo();
    }
    updateLivePlaceValueReadout();
  }

  function renderVisualHint() {
    const cfg = LEVEL_CONFIGS[state.level];
    const isDemo = state.level === 'columns' && state.columnActivity === 'demo';
    if (!cfg.usesVisualHints || state.mode !== 'challenge' || state.completed || isDemo) {
      if (els.visualHintBox) els.visualHintBox.hidden = true;
      clearRodGoalPills();
      return;
    }

    const question = state.questions[state.currentIndex];
    const target = question.target;
    const hundredsNeed = Math.floor(target / 100);
    const tensNeed = Math.floor((target % 100) / 10);
    const onesNeed = target % 10;
    const concept = getConceptStageInfo(state.currentIndex, question);

    els.visualHintBox.hidden = false;
    els.conceptStageBadge.textContent = concept.stageLabel;

    els.btnToggleHint.hidden = concept.autoShow;
    els.btnToggleHint.textContent = state.hintExpanded ? 'Hide Visual Hint' : 'Show Visual Hint';
    els.visualHintBody.hidden = !state.hintExpanded;

    if (state.hintExpanded) {
      els.visualHintText.textContent = `Visual Guide: ${concept.formula}`;
      els.visualBeadDiagram.innerHTML = '';

      if (hundredsNeed > 0) {
        els.visualBeadDiagram.appendChild(
          buildHintBeadGroup(
            hundredsNeed,
            'hundreds',
            `${hundredsNeed} Hundred${hundredsNeed > 1 ? 's' : ''}`
          )
        );
      }
      if (hundredsNeed > 0 && (tensNeed > 0 || onesNeed > 0)) {
        const plusH = document.createElement('span');
        plusH.className = 'hint-plus';
        plusH.textContent = '+';
        els.visualBeadDiagram.appendChild(plusH);
      }
      if (tensNeed > 0) {
        els.visualBeadDiagram.appendChild(
          buildHintBeadGroup(tensNeed, 'tens', `${tensNeed} Ten${tensNeed > 1 ? 's' : ''}`)
        );
      }
      if (tensNeed > 0 && onesNeed > 0) {
        const plus = document.createElement('span');
        plus.className = 'hint-plus';
        plus.textContent = '+';
        els.visualBeadDiagram.appendChild(plus);
      }
      if (onesNeed > 0 || (hundredsNeed === 0 && tensNeed === 0)) {
        els.visualBeadDiagram.appendChild(
          buildHintBeadGroup(onesNeed, 'ones', `${onesNeed} One${onesNeed === 1 ? '' : 's'}`)
        );
      }

      if (els.goalPillHundreds) {
        els.goalPillHundreds.textContent = `Goal: ${hundredsNeed}`;
        els.goalPillHundreds.hidden = hundredsNeed === 0;
      }
      if (els.goalPillTens) {
        els.goalPillTens.textContent = `Goal: ${tensNeed}`;
        els.goalPillTens.hidden = false;
      }
      if (els.goalPillOnes) {
        els.goalPillOnes.textContent = `Goal: ${onesNeed}`;
        els.goalPillOnes.hidden = false;
      }
    } else {
      clearRodGoalPills();
    }
  }

  function updateModeTabsUI() {
    const isChallenge = state.mode === 'challenge';
    const tabMap = [
      [els.tabLevel1Mode, isChallenge && state.level === '1'],
      [els.tabLevel2Mode, isChallenge && state.level === '2'],
      [els.tabAdditionMode, isChallenge && state.level === 'addition'],
      [els.tabMasterMode, isChallenge && state.level === 'master'],
      [els.tabColumnsMode, isChallenge && state.level === 'columns'],
      [els.tabTwoDigitAddMode, isChallenge && state.level === 'twoDigitAdd'],
      [els.tabColAccuracyMode, isChallenge && state.level === 'columnAccuracy'],
      [els.tabSubBasicsMode, isChallenge && state.level === 'subtractionBasics'],
      [els.tabSubChallengeMode, isChallenge && state.level === 'subtractionChallenge'],
      [els.tabDeclinationStormMode, isChallenge && state.level === 'declinationStorm'],
      [els.tabThreeNumberAddMode, isChallenge && state.level === 'threeNumberAdd'],
      [els.tabExploreMode, !isChallenge],
    ];

    tabMap.forEach(([tabEl, isActive]) => {
      if (!tabEl) return;
      tabEl.classList.toggle('is-active', isActive);
      tabEl.setAttribute('aria-selected', String(isActive));
    });

    if (els.voyageBadge) {
      els.voyageBadge.textContent = isChallenge
        ? LEVEL_CONFIGS[state.level].badge
        : 'Azimuth Sandbox \u2022 Free Explore';
    }
  }

  function setMode(mode) {
    state.mode = mode;
    const isChallenge = mode === 'challenge';
    const isTwoCol = isChallenge && Boolean(LEVEL_CONFIGS[state.level].twoColumn);
    const isStorm = isChallenge && Boolean(LEVEL_CONFIGS[state.level].stormTheme);
    const isDeclination = isChallenge && Boolean(LEVEL_CONFIGS[state.level].declinationStorm);
    window.CompassAbacus.Abacus.setColumnMode(isTwoCol ? 2 : 3);
    if (els.voyagePanel) {
      els.voyagePanel.classList.toggle('is-storm-mode', isStorm);
    }
    syncDeclinationEnvironment(isDeclination && !state.completed);
    updateModeTabsUI();

    if (isChallenge) {
      els.exploreIntro.hidden = true;
      els.explorePresets.hidden = true;

      if (state.completed) {
        els.challengeHud.hidden = true;
        els.workbenchContainer.hidden = true;
        els.completionView.hidden = false;
      } else {
        const isColumnDemo = state.level === 'columns' && state.columnActivity === 'demo';
        els.challengeHud.hidden = false;
        els.workbenchContainer.hidden = false;
        els.completionView.hidden = true;
        els.btnCheckAnswer.hidden = isColumnDemo || state.currentSolved;
        els.btnNextQuestion.hidden = isColumnDemo || !state.currentSolved;
      }
    } else {
      els.completionView.hidden = true;
      els.challengeHud.hidden = true;
      els.exploreIntro.hidden = false;
      els.workbenchContainer.hidden = false;
      els.explorePresets.hidden = false;
      els.btnCheckAnswer.hidden = true;
      els.btnNextQuestion.hidden = true;
    }

    renderColumnLessonUI();
    renderTwoDigitHelper();
    renderColumnAccuracyBar();
    renderSubtractionHelper();
    renderPressureGaugeUI();
    renderThreeNumLiveBar();
    renderVisualHint();
  }

  function renderThreeNumLiveBar() {
    const isThreeNum =
      state.mode === 'challenge' &&
      state.level === 'threeNumberAdd' &&
      !state.completed;
    if (!els.threeNumLiveBar) return;
    els.threeNumLiveBar.hidden = !isThreeNum;
    if (!isThreeNum) return;

    const question = state.questions[state.currentIndex];
    const [a, b, c] = question.terms;
    const current = window.CompassAbacus.Abacus
      ? window.CompassAbacus.Abacus.getValue()
      : 0;
    const step1 = a;
    const step2 = a + b;
    const target = question.target;

    if (els.threeNumTermChips) {
      els.threeNumTermChips.innerHTML = '';
      [
        { label: `1st: ${a}`, threshold: step1 },
        { label: `+ ${b} (= ${step2})`, threshold: step2 },
        { label: `+ ${c} (= ?)`, threshold: target },
      ].forEach((chip) => {
        const span = document.createElement('span');
        span.className = `term-chip${current >= chip.threshold ? ' is-reached' : ''}`;
        span.textContent = chip.label;
        els.threeNumTermChips.appendChild(span);
      });
    }

    if (els.btnThreeNumLoadFirst) {
      els.btnThreeNumLoadFirst.textContent = `Load ${a}`;
    }

    if (els.threeNumLiveFeedback) {
      els.threeNumLiveFeedback.classList.remove('is-tracking', 'is-match', 'is-over');
      if (current === target) {
        els.threeNumLiveFeedback.classList.add('is-match');
        els.threeNumLiveFeedback.textContent = `Exact Total: ${current}! Click Check Bearing \u2713`;
      } else if (current > target) {
        els.threeNumLiveFeedback.classList.add('is-over');
        els.threeNumLiveFeedback.textContent = `Too High (${current}) \u2014 Slide ${current - target} down`;
      } else if (current === step2) {
        els.threeNumLiveFeedback.classList.add('is-tracking');
        els.threeNumLiveFeedback.textContent = `At ${step2}! Now add ${c} more`;
      } else if (current === step1) {
        els.threeNumLiveFeedback.classList.add('is-tracking');
        els.threeNumLiveFeedback.textContent = `At ${step1}! Add ${b} next`;
      } else {
        els.threeNumLiveFeedback.classList.add('is-tracking');
        els.threeNumLiveFeedback.textContent = `Running Total: ${current} (${target - current} to go)`;
      }
    }
  }

  function stopPressureDrift() {
    if (state.pressureTimerId !== null) {
      window.clearInterval(state.pressureTimerId);
      state.pressureTimerId = null;
    }
  }

  function startPressureDrift() {
    stopPressureDrift();
    state.pressureTimerId = window.setInterval(() => {
      if (
        state.mode !== 'challenge' ||
        state.level !== 'declinationStorm' ||
        state.currentSolved ||
        state.completed
      ) {
        return;
      }
      if (state.pressure > 20) {
        state.pressure = Math.max(20, state.pressure - 2);
        renderPressureGaugeUI();
      }
    }, 3500);
  }

  function syncDeclinationEnvironment(active) {
    document.body.classList.toggle('is-declination-storm', active);
    if (els.topBarChartStatus) {
      els.topBarChartStatus.textContent = active
        ? 'Chart IV \u2022 Declination Storm'
        : 'Chart I \u2022 Calm Waters';
    }
    if (active) {
      startPressureDrift();
    } else {
      stopPressureDrift();
    }
  }

  function renderPressureGaugeUI() {
    const isStormPhase =
      state.mode === 'challenge' &&
      state.level === 'declinationStorm' &&
      !state.completed;
    if (!els.pressureGaugePanel) return;
    els.pressureGaugePanel.hidden = !isStormPhase;
    if (!isStormPhase) return;

    const pct = Math.max(0, Math.min(100, state.pressure));
    const hpa = Math.round(985 + (pct / 100) * 40);
    const angle = -70 + (pct / 100) * 140;

    if (els.pressureGaugeNeedle) {
      els.pressureGaugeNeedle.setAttribute(
        'transform',
        `translate(44, 48) rotate(${angle.toFixed(1)})`
      );
    }
    if (els.pressureBarFill) {
      els.pressureBarFill.style.width = `${pct}%`;
    }
    if (els.pressureGaugeStatus) {
      els.pressureGaugeStatus.classList.remove('is-steady', 'is-watch', 'is-low');
      if (pct >= 60) {
        els.pressureGaugeStatus.classList.add('is-steady');
        els.pressureGaugeStatus.textContent = `${hpa} hPa \u2022 Steady (${pct}%)`;
      } else if (pct >= 35) {
        els.pressureGaugeStatus.classList.add('is-watch');
        els.pressureGaugeStatus.textContent = `${hpa} hPa \u2022 Watch (${pct}%)`;
      } else {
        els.pressureGaugeStatus.classList.add('is-low');
        els.pressureGaugeStatus.textContent = `${hpa} hPa \u2022 Squall (${pct}%)`;
      }
    }

    const question = state.questions[state.currentIndex];
    if (els.btnStormLoadStart && question) {
      els.btnStormLoadStart.textContent = `Load ${question.terms[0]}`;
    }
    if (els.pressureTipText) {
      els.pressureTipText.textContent =
        pct >= 60
          ? 'Pressure steady! Solve accurately to earn +2 Pressure Bonus per question.'
          : 'Pressure dipping \u2014 solve the next calculation accurately to restore +15% pressure!';
    }
  }

  function renderSubtractionHelper() {
    const isSub =
      state.mode === 'challenge' &&
      (state.level === 'subtractionBasics' || state.level === 'subtractionChallenge') &&
      !state.completed;
    if (els.subtractionHelperBar) {
      els.subtractionHelperBar.hidden = !isSub;
    }
    if (els.subChallengeGuide) {
      els.subChallengeGuide.hidden = !(
        state.mode === 'challenge' &&
        state.level === 'subtractionChallenge' &&
        !state.completed
      );
    }
    if (!isSub) return;

    const question = state.questions[state.currentIndex];
    const [a, b] = question.terms;
    const aT = Math.floor(a / 10);
    const aO = a % 10;
    const bT = Math.floor(b / 10);
    const bO = b % 10;

    if (state.level === 'subtractionChallenge') {
      if (els.subtractionStageTag) {
        els.subtractionStageTag.textContent = question.needsBorrow
          ? 'With Borrowing'
          : 'Direct Column Sub';
      }
      if (els.subtractionBreakdownText) {
        els.subtractionBreakdownText.textContent = `${a} (${aT}T ${aO}O) \u2212 ${b} (${bT}T ${bO}O) \u2014 subtract Ones, then Tens`;
      }
      if (els.btnReloadMinuend) {
        els.btnReloadMinuend.textContent = `Reset Start (${a})`;
      }
      renderSubChallengeGuideSteps();
      return;
    }

    if (els.subtractionStageTag) {
      els.subtractionStageTag.textContent = question.stageLabel;
    }
    if (els.subtractionBreakdownText) {
      els.subtractionBreakdownText.textContent =
        aO < b && a >= 10
          ? `Start with ${a}. To subtract ${b}, trade 1 Ten for 10 Ones or count down ${b} steps!`
          : `Start with ${a}. Slide ${b} bead${b === 1 ? '' : 's'} DOWN from the active deck.`;
    }
    if (els.btnReloadMinuend) {
      els.btnReloadMinuend.textContent = `Reset Start (${a})`;
    }
  }

  function renderSubChallengeGuideSteps() {
    if (state.level !== 'subtractionChallenge' || !els.subGuideMessage) return;
    const question = state.questions[state.currentIndex];
    const [a, b] = question.terms;
    const aT = Math.floor(a / 10);
    const aO = a % 10;
    const bT = Math.floor(b / 10);
    const bO = b % 10;
    const ansT = Math.floor(question.target / 10);
    const ansO = question.target % 10;

    [
      [els.btnSubStep1, 1],
      [els.btnSubStep2, 2],
      [els.btnSubStep3, 3],
    ].forEach(([btn, stepNum]) => {
      if (!btn) return;
      btn.classList.toggle('is-active', state.subGuideStep === stepNum);
    });

    if (state.subGuideStep === 1) {
      els.subGuideMessage.textContent = `Step 1: Start with ${a} already loaded on the two columns — ${aT} Tens beads (${aT * 10}) and ${aO} Ones beads (${aO}).`;
    } else if (state.subGuideStep === 2) {
      els.subGuideMessage.textContent = question.needsBorrow
        ? `Step 2 (Ones): ${aO} Ones is smaller than ${bO} Ones! Borrow 1 Ten (10) so you have ${aO + 10} Ones, then subtract ${bO} to leave ${ansO} Ones.`
        : `Step 2 (Ones): Slide ${bO} bead${b === 1 ? '' : 's'} DOWN on the Ones column (${aO} \u2212 ${bO} = ${ansO} Ones).`;
    } else {
      els.subGuideMessage.textContent = question.needsBorrow
        ? `Step 3 (Tens): After borrowing 1 Ten, ${aT - 1} Tens remain. Subtract ${bT} Ten${bT === 1 ? '' : 's'} to leave ${ansT} Tens (${ansT * 10}) \u2192 Total ${question.target}!`
        : `Step 3 (Tens): Slide ${bT} bead${bT === 1 ? '' : 's'} DOWN on the Tens column (${aT} \u2212 ${bT} = ${ansT} Tens) \u2192 Total ${question.target}!`;
    }
  }

  function setColumnPillStatus(pillEl, status, text) {
    if (!pillEl) return;
    pillEl.classList.remove('is-pending', 'is-accurate', 'is-error');
    pillEl.classList.add(`is-${status}`);
    pillEl.textContent = text;
  }

  function renderColumnAccuracyBar(evaluatedCounts = null) {
    const isAccuracy =
      state.mode === 'challenge' && state.level === 'columnAccuracy' && !state.completed;
    if (!els.columnAccuracyBar) return;
    els.columnAccuracyBar.hidden = !isAccuracy;
    if (!isAccuracy) return;

    if (els.accuracyMistakeCount) {
      els.accuracyMistakeCount.textContent = String(state.totalMistakes);
    }

    if (!evaluatedCounts) {
      const counts = window.CompassAbacus.Abacus
        ? window.CompassAbacus.Abacus.getCounts()
        : { tens: 0, ones: 0 };
      setColumnPillStatus(
        els.colStatusTens,
        'pending',
        counts.tens > 0 ? `Tens Column: ${counts.tens} Set` : 'Tens Column: Position Beads'
      );
      setColumnPillStatus(
        els.colStatusOnes,
        'pending',
        counts.ones > 0 ? `Ones Column: ${counts.ones} Set` : 'Ones Column: Position Beads'
      );
      return;
    }

    const target = state.questions[state.currentIndex].target;
    const expectedHundreds = Math.floor(target / 100);
    const expectedTens = Math.floor((target % 100) / 10);
    const expectedOnes = target % 10;

    if (evaluatedCounts.tens === expectedTens) {
      setColumnPillStatus(
        els.colStatusTens,
        'accurate',
        `Tens Column: Accurate (${expectedTens}) \u2713`
      );
    } else {
      setColumnPillStatus(
        els.colStatusTens,
        'error',
        `Tens Column: ${evaluatedCounts.tens} (Check Tens)`
      );
    }

    if (evaluatedCounts.ones === expectedOnes) {
      setColumnPillStatus(
        els.colStatusOnes,
        'accurate',
        `Ones Column: Accurate (${expectedOnes}) \u2713`
      );
    } else {
      setColumnPillStatus(
        els.colStatusOnes,
        'error',
        `Ones Column: ${evaluatedCounts.ones} (Check Ones)`
      );
    }
  }

  function renderTwoDigitHelper() {
    const isTwoDigitAdd =
      state.mode === 'challenge' && state.level === 'twoDigitAdd' && !state.completed;
    if (!els.twoDigitHelperBar) return;
    els.twoDigitHelperBar.hidden = !isTwoDigitAdd;
    if (!isTwoDigitAdd) return;

    const question = state.questions[state.currentIndex];
    const [a, b] = question.terms;
    const aT = Math.floor(a / 10);
    const aO = a % 10;
    const bT = Math.floor(b / 10);
    const bO = b % 10;

    if (els.twoDigitStageTag) {
      els.twoDigitStageTag.textContent = question.hasCarry
        ? 'With Regrouping'
        : 'Direct Column Add';
    }
    if (els.twoDigitBreakdownText) {
      els.twoDigitBreakdownText.textContent = `${a} (${aT}T ${aO}O) + ${b} (${bT}T ${bO}O) \u2014 slide beads up on Tens & Ones`;
    }
    if (els.btnLoadFirstAddend) {
      els.btnLoadFirstAddend.textContent = `Load ${a} onto Abacus`;
    }
  }

  function renderCurrentQuestion() {
    const cfg = LEVEL_CONFIGS[state.level];
    const question = state.questions[state.currentIndex];
    const qNumber = state.currentIndex + 1;
    const isColumnDemo = state.level === 'columns' && state.columnActivity === 'demo';

    if (els.challengeKicker) els.challengeKicker.textContent = cfg.kicker;
    if (els.voyageHeading) els.voyageHeading.textContent = cfg.title;
    if (els.challengeInstruction) els.challengeInstruction.innerHTML = cfg.instructionHtml;

    if (els.targetNumberDisplay) {
      els.targetNumberDisplay.textContent = isColumnDemo ? 'Demo' : question.display;
      els.targetNumberDisplay.classList.toggle(
        'target-number--equation',
        !isColumnDemo &&
          (question.kind === 'addition' ||
            question.kind === 'columns' ||
            question.kind === 'twoDigitAdd' ||
            question.kind === 'columnAccuracy' ||
            question.kind === 'subtraction' ||
            question.kind === 'twoDigitSub' ||
            question.kind === 'stormMix' ||
            question.kind === 'threeNumAdd')
      );
    }
    if (els.targetWordDisplay) {
      els.targetWordDisplay.textContent = isColumnDemo
        ? 'Try Moving Beads'
        : question.subtext;
    }
    if (els.questionCounter) {
      els.questionCounter.textContent = isColumnDemo
        ? `Demo ${state.demoIndex + 1} / ${COLUMN_DEMOS.length}`
        : `${qNumber} / ${TOTAL_QUESTIONS}`;
    }
    if (els.challengeProgressFill) {
      const ratio = isColumnDemo
        ? (state.demoIndex + 1) / COLUMN_DEMOS.length
        : qNumber / TOTAL_QUESTIONS;
      els.challengeProgressFill.style.width = `${ratio * 100}%`;
    }
    if (els.challengeScore) {
      els.challengeScore.textContent = String(state.score);
    }

    if (cfg.usesVisualHints && !isColumnDemo) {
      const concept = getConceptStageInfo(state.currentIndex, question);
      state.hintExpanded = concept.autoShow;
    } else {
      state.hintExpanded = false;
    }

    els.btnCheckAnswer.hidden = isColumnDemo;
    els.btnCheckAnswer.textContent =
      state.level === 'columnAccuracy' ? 'Submit Answer' : 'Check Bearing';
    els.btnNextQuestion.hidden = true;
    els.btnNextQuestion.textContent =
      qNumber === TOTAL_QUESTIONS ? 'Finish Voyage \u2192' : 'Next Question \u2192';

    if (els.targetCard) {
      els.targetCard.classList.remove('is-entering');
      void els.targetCard.offsetWidth;
      els.targetCard.classList.add('is-entering');
    }

    hideFeedback();
    renderColumnLessonUI();
    renderTwoDigitHelper();
    renderColumnAccuracyBar();
    renderSubtractionHelper();
    renderPressureGaugeUI();
    renderThreeNumLiveBar();
    renderVisualHint();
  }

  function getInitialValueForCurrentQuestion() {
    if (state.level === 'columns') {
      return state.columnActivity === 'demo' ? COLUMN_DEMOS[state.demoIndex].defaultValue : 0;
    }
    if (
      (state.level === 'subtractionBasics' || state.level === 'subtractionChallenge') &&
      state.questions[state.currentIndex]
    ) {
      return state.questions[state.currentIndex].terms[0];
    }
    return 0;
  }

  function startNewSession(level = state.level) {
    const targetLevel = normalizeLevelKey(level);
    state.level = targetLevel;
    state.columnActivity = targetLevel === 'columns' ? 'demo' : 'practice';
    state.demoIndex = 0;
    state.subGuideStep = 1;
    state.pressure = 85;
    state.questions = LEVEL_CONFIGS[targetLevel].buildQuestions();
    state.currentIndex = 0;
    state.score = 0;
    state.firstTryCount = 0;
    state.totalMistakes = 0;
    state.attemptsOnCurrent = 0;
    state.currentSolved = false;
    state.hintExpanded = false;
    state.results = [];
    state.completed = false;

    window.CompassAbacus.Abacus.setValue(getInitialValueForCurrentQuestion(), {
      silent: true,
    });
    setMode('challenge');
    renderCurrentQuestion();
  }

  function checkCurrentAnswer() {
    if (state.mode !== 'challenge' || state.currentSolved || state.completed) return;

    const { Abacus, Audio } = window.CompassAbacus;
    const question = state.questions[state.currentIndex];
    const target = question.target;
    const currentValue = Abacus.getValue();
    const counts = Abacus.getCounts();

    const expectedHundreds = Math.floor(target / 100);
    const expectedTens = Math.floor((target % 100) / 10);
    const expectedOnes = target % 10;

    if (question.kind === 'columnAccuracy') {
      if (counts.tens === 0 || counts.ones === 0) {
        Audio.playHint();
        showFeedback(
          'hint',
          'Position beads in BOTH the Tens and Ones columns before submitting your answer!'
        );
        renderColumnAccuracyBar();
        return;
      }
    }

    state.attemptsOnCurrent += 1;

    if (currentValue === target) {
      const isFirstTry = state.attemptsOnCurrent === 1;
      let pointsEarned =
        question.kind === 'columnAccuracy'
          ? isFirstTry
            ? 10
            : state.attemptsOnCurrent === 2
              ? 6
              : 3
          : isFirstTry
            ? 10
            : 5;

      let stormBonus = 0;
      if (question.kind === 'stormMix') {
        if (state.pressure >= 60) {
          stormBonus = 2;
          pointsEarned += stormBonus;
        }
        state.pressure = Math.min(100, state.pressure + 15);
        renderPressureGaugeUI();
      }

      state.score += pointsEarned;
      if (isFirstTry) state.firstTryCount += 1;

      state.currentSolved = true;
      state.results.push({
        target,
        badgeLabel: question.badgeLabel,
        firstTry: isFirstTry,
      });

      if (els.challengeScore) {
        els.challengeScore.textContent = String(state.score);
      }
      if (els.scorePill) {
        els.scorePill.classList.remove('is-popping');
        void els.scorePill.offsetWidth;
        els.scorePill.classList.add('is-popping');
      }

      if (question.kind === 'columnAccuracy') {
        renderColumnAccuracyBar(counts);
      }

      Audio.playSuccess();
      const praise = PRAISE_PHRASES[state.currentIndex % PRAISE_PHRASES.length];
      const successMsg =
        question.kind === 'addition' ||
        question.kind === 'twoDigitAdd' ||
        question.kind === 'columnAccuracy'
          ? `${praise} ${question.display} = ${target} (${Math.floor(target / 10)} Tens + ${target % 10} Ones)! +${pointsEarned} pts`
          : question.kind === 'stormMix'
            ? `${praise} ${question.display} = ${target}! +${pointsEarned} pts${stormBonus ? ' (incl. +2 Pressure Bonus)' : ''} \u2022 Pressure ${state.pressure}%`
            : question.kind === 'threeNumAdd'
              ? `${praise} ${question.display} = ${target}! +${pointsEarned} pts`
            : question.kind === 'subtraction' || question.kind === 'twoDigitSub'
              ? `${praise} ${question.terms[0]} \u2212 ${question.terms[1]} = ${target} (${Math.floor(target / 10)} Tens + ${target % 10} Ones)! +${pointsEarned} pts`
              : question.kind === 'columns'
                ? `${praise} ${target} = ${Math.floor(target / 10)} Tens + ${target % 10} Ones! +${pointsEarned} pts`
                : `${praise} You set ${target} (${NUMBER_WORDS[target]})! +${pointsEarned} pts`;
      showFeedback('success', successMsg);

      els.btnCheckAnswer.hidden = true;
      els.btnNextQuestion.hidden = false;
      els.btnNextQuestion.focus();
      return;
    }

    Audio.playHint();

    if (LEVEL_CONFIGS[state.level].usesVisualHints && !state.hintExpanded) {
      state.hintExpanded = true;
      renderVisualHint();
    }

    if (question.kind === 'columnAccuracy') {
      state.totalMistakes += 1;
      renderColumnAccuracyBar(counts);

      const tensOk = counts.tens === expectedTens;
      const onesOk = counts.ones === expectedOnes;
      const [a, b] = question.terms;

      if (!tensOk && !onesOk) {
        showFeedback(
          'hint',
          `Mistake #${state.totalMistakes}: Both columns need adjustment for ${a} + ${b}. You placed ${counts.tens} Tens and ${counts.ones} Ones \u2014 aim for ${expectedTens} Tens (${expectedTens * 10}) and ${expectedOnes} Ones.`
        );
      } else if (!tensOk) {
        showFeedback(
          'hint',
          `Mistake #${state.totalMistakes}: Ones column is accurate (${expectedOnes}), but Tens column has ${counts.tens} (${counts.tens * 10}) instead of ${expectedTens} (${expectedTens * 10})${question.hasCarry ? ' \u2014 remember to carry +1 Ten!' : '.'}`
        );
      } else {
        showFeedback(
          'hint',
          `Mistake #${state.totalMistakes}: Tens column is accurate (${expectedTens * 10}), but Ones column has ${counts.ones} instead of ${expectedOnes}.`
        );
      }
      return;
    }

    if (question.kind === 'columns') {
      if (counts.tens !== expectedTens) {
        showFeedback(
          'hint',
          `Check the Tens column! You have ${counts.tens} Tens (${counts.tens * 10}), but ${target} needs ${expectedTens} Tens (${expectedTens * 10}) and ${expectedOnes} Ones.`
        );
      } else {
        showFeedback(
          'hint',
          `Tens column is right (${expectedTens} Tens = ${expectedTens * 10})! Now set the Ones column to ${expectedOnes}.`
        );
      }
      return;
    }

    if (question.kind === 'twoDigitAdd' || question.kind === 'columnAccuracy') {
      if (currentValue === 0) {
        showFeedback(
          'hint',
          `Tip: Click "Load ${question.terms[0]} onto Abacus" or slide beads up to add ${question.display}.`
        );
      } else if (counts.tens !== expectedTens) {
        showFeedback(
          'hint',
          `You set ${currentValue}. Check the Tens column: ${question.display} ends with ${expectedTens} Tens (${expectedTens * 10}) and ${expectedOnes} Ones.`
        );
      } else {
        showFeedback(
          'hint',
          `Tens column is spot on (${expectedTens * 10})! Adjust the Ones column to ${expectedOnes} to get ${target}.`
        );
      }
      return;
    }

    if (question.kind === 'threeNumAdd') {
      if (currentValue === 0) {
        showFeedback(
          'hint',
          `Start adding! Click "Load ${question.terms[0]}" or slide beads up to add ${question.display}.`
        );
      } else if (expectedHundreds > 0 && counts.hundreds !== expectedHundreds) {
        showFeedback(
          'hint',
          `Shift into Hundreds! ${question.display} reaches ${target} (${expectedHundreds} Hundred${expectedHundreds > 1 ? 's' : ''}, ${expectedTens} Tens, ${expectedOnes} Ones).`
        );
      } else if (counts.tens !== expectedTens) {
        showFeedback(
          'hint',
          `Check Tens: you set ${currentValue}, but ${question.display} has ${expectedTens} Tens (${expectedTens * 10}) and ${expectedOnes} Ones.`
        );
      } else {
        showFeedback(
          'hint',
          `Almost there! Adjust the Ones column to ${expectedOnes} to reach ${target}.`
        );
      }
      return;
    }

    if (question.kind === 'stormMix') {
      state.pressure = Math.max(20, state.pressure - 8);
      renderPressureGaugeUI();
      if (currentValue === 0) {
        showFeedback(
          'hint',
          `Tip: Click "Load ${question.terms[0]}" or slide beads up to solve ${question.display}.`
        );
      } else if (counts.tens !== expectedTens) {
        showFeedback(
          'hint',
          `Check the Tens column: you set ${currentValue}, but ${question.display} equals ${expectedTens} Tens (${expectedTens * 10}) and ${expectedOnes} Ones.`
        );
      } else {
        showFeedback(
          'hint',
          `Tens column matches (${expectedTens * 10})! Adjust the Ones column to ${expectedOnes} to reach ${target}.`
        );
      }
      return;
    }

    if (question.kind === 'twoDigitSub') {
      const [a, b] = question.terms;
      if (currentValue === a) {
        showFeedback(
          'hint',
          `You still have ${a} loaded! Subtract ${b} by sliding beads DOWN in the Ones and Tens columns.`
        );
      } else if (counts.tens !== expectedTens) {
        showFeedback(
          'hint',
          `Check the Tens column: you have ${counts.tens} Tens (${counts.tens * 10}), but ${a} \u2212 ${b} leaves ${expectedTens} Tens (${expectedTens * 10}) and ${expectedOnes} Ones${question.needsBorrow ? ' (remember borrowing 1 Ten!)' : '.'}`
        );
      } else {
        showFeedback(
          'hint',
          `Tens column is accurate (${expectedTens * 10})! Adjust the Ones column to ${expectedOnes} to get ${target}.`
        );
      }
      return;
    }

    if (question.kind === 'subtraction') {
      const [a, b] = question.terms;
      if (currentValue === a) {
        showFeedback(
          'hint',
          `You still have all ${a} beads active! Slide ${b} bead${b === 1 ? '' : 's'} DOWN to subtract.`
        );
      } else if (currentValue > target) {
        const extra = currentValue - target;
        showFeedback(
          'hint',
          `Almost! You have ${currentValue} left. Slide ${extra} more bead${extra === 1 ? '' : 's'} DOWN to find ${a} \u2212 ${b}.`
        );
      } else {
        const short = target - currentValue;
        showFeedback(
          'hint',
          `Too many beads removed (${currentValue} left)! Move ${short} bead${short === 1 ? '' : 's'} back UP, or click "Reset Start (${a})".`
        );
      }
      return;
    }

    if (question.kind === 'addition') {
      if (currentValue === 0) {
        showFeedback(
          'hint',
          `Set sail! Slide beads up on the abacus to find ${question.display}.`
        );
      } else if (currentValue < target) {
        const diff = target - currentValue;
        showFeedback(
          'hint',
          `Great effort! ${question.display} is higher than ${currentValue} \u2014 try adding ${diff} more!`
        );
      } else {
        const diff = currentValue - target;
        showFeedback(
          'hint',
          `Close! ${question.display} is lower than ${currentValue} \u2014 slide ${diff} bead${diff === 1 ? '' : 's'} down.`
        );
      }
      return;
    }

    if (expectedTens > 0 && counts.tens !== expectedTens) {
      showFeedback(
        'hint',
        `You set ${currentValue}. Hint: ${target} needs ${expectedTens} Ten${expectedTens > 1 ? 's' : ''} bead${expectedTens > 1 ? 's' : ''} (${expectedTens * 10}) and ${expectedOnes} One${expectedOnes === 1 ? '' : 's'}!`
      );
    } else if (currentValue < target) {
      const diff = target - currentValue;
      showFeedback(
        'hint',
        `Too low! You set ${currentValue}. Move ${diff} more bead${diff === 1 ? '' : 's'} up to reach ${target}.`
      );
    } else {
      const diff = currentValue - target;
      showFeedback(
        'hint',
        `Too high! You set ${currentValue}. Slide ${diff} bead${diff === 1 ? '' : 's'} down to reach ${target}.`
      );
    }
  }

  function renderCompletionScreen() {
    const cfg = LEVEL_CONFIGS[state.level];
    state.completed = true;
    els.challengeHud.hidden = true;
    els.workbenchContainer.hidden = true;
    els.completionView.hidden = false;
    syncDeclinationEnvironment(false);
    clearRodGoalPills();

    if (els.completionBanner) els.completionBanner.textContent = cfg.completionBanner;
    if (els.completionHeading) els.completionHeading.textContent = cfg.completionTitle;
    if (els.masteryTitle) els.masteryTitle.textContent = cfg.masteryTitle;

    const earnedStars = state.score >= 85 ? 3 : state.score >= 55 ? 2 : 1;
    if (els.completionStars) {
      const stars = els.completionStars.querySelectorAll('.star-icon');
      stars.forEach((star, idx) => {
        star.classList.toggle('is-earned', idx < earnedStars);
      });
    }

    if (els.finalScoreValue) {
      els.finalScoreValue.textContent =
        state.level === 'declinationStorm'
          ? `${state.score} pts`
          : `${state.score} / 100`;
    }
    if (els.finalAccuracyValue) {
      els.finalAccuracyValue.textContent = `${state.firstTryCount} / ${TOTAL_QUESTIONS}`;
    }
    if (els.completionSummary) {
      if (state.level === 'threeNumberAdd') {
        els.completionSummary.textContent =
          earnedStars === 3
            ? 'Declination Shift Mastered! You calculated all 10 three-number addition totals up to the Hundreds column.'
            : 'Well navigated! Keep practicing three-number addition across all 3 columns to earn 3 stars.';
      } else if (state.level === 'declinationStorm') {
        els.completionSummary.textContent =
          state.pressure >= 60
            ? `Storm Conquered! You solved all 10 mixed operations while holding pressure steady at ${state.pressure}%.`
            : `Declination Storm Cleared! You finished all 10 mixed add & subtract challenges with ${state.pressure}% pressure.`;
      } else if (state.level === 'subtractionChallenge') {
        els.completionSummary.textContent =
          earnedStars === 3
            ? 'Two-Digit Subtraction Master! You conquered all 10 column subtraction challenges.'
            : 'Well weathered! Keep practicing two-digit subtraction on the columns to earn all 3 stars.';
      } else if (state.level === 'subtractionBasics') {
        els.completionSummary.textContent =
          earnedStars === 3
            ? 'Storm Weathered! You mastered all 10 gradually harder subtraction challenges on the abacus.'
            : 'Well steered through the storm! Practice subtraction beads again to earn all 3 stars.';
      } else if (state.level === 'columnAccuracy') {
        els.completionSummary.textContent =
          state.totalMistakes === 0
            ? 'Flawless Column Accuracy! Zero mistakes across all 10 two-digit column challenges.'
            : `Column Accuracy complete! You finished all 10 challenges with ${state.totalMistakes} total mistake${state.totalMistakes === 1 ? '' : 's'}.`;
      } else if (state.level === 'twoDigitAdd') {
        els.completionSummary.textContent =
          earnedStars === 3
            ? 'Two-Digit Addition Master! You calculated all 10 two-digit sums using the Ones and Tens columns.'
            : 'Well sailed! Keep practicing two-digit column addition to earn all 3 compass stars.';
      } else if (state.level === 'columns') {
        els.completionSummary.textContent =
          earnedStars === 3
            ? 'Column Navigator! You mastered Tens and Ones place values across the two-column abacus.'
            : 'Well sailed! Keep practicing Tens and Ones columns to earn all 3 compass stars.';
      } else if (state.level === 'master') {
        els.completionSummary.textContent =
          earnedStars === 3
            ? 'Addition Master! You conquered all 10 harder sums up to 20 on the compass abacus.'
            : 'Well sailed! Keep practicing sums up to 20 to earn all 3 Addition Master stars.';
      } else if (state.level === 'addition') {
        els.completionSummary.textContent =
          earnedStars === 3
            ? 'Brilliant Navigator! You solved all 10 single-digit addition challenges on the abacus.'
            : 'Great voyage! Keep practicing single-digit addition to earn all 3 compass stars.';
      } else {
        const rangeText = state.level === '2' ? '1 to 20' : '1 to 10';
        els.completionSummary.textContent =
          earnedStars === 3
            ? `Master Navigator! You conquered all 10 unique challenges from ${rangeText}.`
            : `Great voyage! Keep practicing numbers ${rangeText} to earn all 3 compass stars.`;
      }
    }

    if (els.masteryBadges) {
      els.masteryBadges.innerHTML = '';
      const displayResults =
        state.level === 'addition' ||
        state.level === 'master' ||
        state.level === 'columns' ||
        state.level === 'twoDigitAdd' ||
        state.level === 'columnAccuracy' ||
        state.level === 'subtractionBasics' ||
        state.level === 'subtractionChallenge' ||
        state.level === 'declinationStorm' ||
        state.level === 'threeNumberAdd'
          ? state.results
          : [...state.results].sort((a, b) => a.target - b.target);

      displayResults.forEach(({ badgeLabel, firstTry }) => {
        const badge = document.createElement('span');
        badge.className = `mastery-badge${firstTry ? '' : ' is-retried'}`;
        badge.textContent = badgeLabel;
        badge.title = firstTry ? `${badgeLabel}: First try` : `${badgeLabel}: Solved with retry`;
        els.masteryBadges.appendChild(badge);
      });
    }

    if (els.btnNextLevel) {
      const hasNext = Boolean(cfg.nextLevelKey);
      els.btnNextLevel.hidden = !hasNext;
      if (hasNext) {
        els.btnNextLevel.textContent = cfg.nextLevelLabel;
      }
    }

    window.CompassAbacus.Audio.playSuccess();
    if (els.btnPlayAgain) els.btnPlayAgain.focus();
  }

  function advanceQuestion() {
    if (!state.currentSolved) return;

    if (state.currentIndex + 1 >= TOTAL_QUESTIONS) {
      renderCompletionScreen();
      return;
    }

    state.currentIndex += 1;
    state.attemptsOnCurrent = 0;
    state.currentSolved = false;
    state.subGuideStep = 1;
    window.CompassAbacus.Abacus.setValue(getInitialValueForCurrentQuestion(), {
      silent: true,
    });
    renderCurrentQuestion();
  }

  function bindEvents() {
    const { Audio, Abacus } = window.CompassAbacus;

    const switchLevelTab = (levelKey, freq) => {
      Audio.playChime(freq, 0.1);
      if (state.level !== levelKey) {
        startNewSession(levelKey);
      } else {
        setMode('challenge');
      }
    };

    if (els.tabLevel1Mode) {
      els.tabLevel1Mode.addEventListener('click', () => switchLevelTab('1', 587.33));
    }
    if (els.tabLevel2Mode) {
      els.tabLevel2Mode.addEventListener('click', () => switchLevelTab('2', 659.25));
    }
    if (els.tabAdditionMode) {
      els.tabAdditionMode.addEventListener('click', () => switchLevelTab('addition', 698.46));
    }
    if (els.tabMasterMode) {
      els.tabMasterMode.addEventListener('click', () => switchLevelTab('master', 739.99));
    }
    if (els.tabColumnsMode) {
      els.tabColumnsMode.addEventListener('click', () => switchLevelTab('columns', 783.99));
    }
    if (els.tabTwoDigitAddMode) {
      els.tabTwoDigitAddMode.addEventListener('click', () => switchLevelTab('twoDigitAdd', 830.61));
    }
    if (els.tabColAccuracyMode) {
      els.tabColAccuracyMode.addEventListener('click', () => switchLevelTab('columnAccuracy', 880));
    }
    if (els.tabSubBasicsMode) {
      els.tabSubBasicsMode.addEventListener('click', () => switchLevelTab('subtractionBasics', 523.25));
    }
    if (els.tabSubChallengeMode) {
      els.tabSubChallengeMode.addEventListener('click', () => switchLevelTab('subtractionChallenge', 587.33));
    }
    if (els.tabDeclinationStormMode) {
      els.tabDeclinationStormMode.addEventListener('click', () => switchLevelTab('declinationStorm', 659.25));
    }
    if (els.tabThreeNumberAddMode) {
      els.tabThreeNumberAddMode.addEventListener('click', () => switchLevelTab('threeNumberAdd', 698.46));
    }

    if (els.btnThreeNumLoadFirst) {
      els.btnThreeNumLoadFirst.addEventListener('click', () => {
        if (state.level !== 'threeNumberAdd' || state.currentSolved || state.completed) return;
        const firstVal = state.questions[state.currentIndex].terms[0];
        Audio.playChime(587.33, 0.12);
        Abacus.setValue(firstVal);
      });
    }

    if (els.btnStormLoadStart) {
      els.btnStormLoadStart.addEventListener('click', () => {
        if (state.level !== 'declinationStorm' || state.currentSolved || state.completed) return;
        const startVal = state.questions[state.currentIndex].terms[0];
        Audio.playChime(587.33, 0.12);
        Abacus.setValue(startVal);
      });
    }

    if (els.btnReloadMinuend) {
      els.btnReloadMinuend.addEventListener('click', () => {
        if (
          (state.level !== 'subtractionBasics' && state.level !== 'subtractionChallenge') ||
          state.currentSolved ||
          state.completed
        ) {
          return;
        }
        const startVal = state.questions[state.currentIndex].terms[0];
        Audio.playChime(523.25, 0.12);
        Abacus.setValue(startVal);
      });
    }

    [
      [els.btnSubStep1, 1],
      [els.btnSubStep2, 2],
      [els.btnSubStep3, 3],
    ].forEach(([btn, stepNum]) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        state.subGuideStep = stepNum;
        Audio.playChime(523.25 + stepNum * 45, 0.08);
        renderSubChallengeGuideSteps();
      });
    });

    if (els.btnLoadFirstAddend) {
      els.btnLoadFirstAddend.addEventListener('click', () => {
        if (state.level !== 'twoDigitAdd' || state.currentSolved || state.completed) return;
        const firstVal = state.questions[state.currentIndex].terms[0];
        Audio.playChime(587.33, 0.12);
        Abacus.setValue(firstVal);
      });
    }

    const switchColumnActivity = (activity) => {
      if (state.level !== 'columns') return;
      state.columnActivity = activity;
      if (activity === 'practice') {
        state.currentIndex = 0;
        state.score = 0;
        state.firstTryCount = 0;
        state.attemptsOnCurrent = 0;
        state.currentSolved = false;
        state.results = [];
        state.completed = false;
        Abacus.setValue(0, { silent: true });
      } else {
        Abacus.setValue(COLUMN_DEMOS[state.demoIndex].defaultValue, { silent: true });
      }
      setMode('challenge');
      renderCurrentQuestion();
    };

    if (els.btnColDemoTab) {
      els.btnColDemoTab.addEventListener('click', () => {
        Audio.playChime(523.25, 0.1);
        switchColumnActivity('demo');
      });
    }
    if (els.btnColPracticeTab) {
      els.btnColPracticeTab.addEventListener('click', () => {
        Audio.playChime(659.25, 0.12);
        switchColumnActivity('practice');
      });
    }
    if (els.btnStartColPractice) {
      els.btnStartColPractice.addEventListener('click', () => {
        Audio.playChime(698.46, 0.14);
        switchColumnActivity('practice');
      });
    }
    if (els.btnDemoPrev) {
      els.btnDemoPrev.addEventListener('click', () => {
        if (state.demoIndex > 0) {
          state.demoIndex -= 1;
          Audio.playChime(523.25, 0.1);
          Abacus.setValue(COLUMN_DEMOS[state.demoIndex].defaultValue, { silent: true });
          renderCurrentQuestion();
        }
      });
    }
    if (els.btnDemoNext) {
      els.btnDemoNext.addEventListener('click', () => {
        if (state.demoIndex < COLUMN_DEMOS.length - 1) {
          state.demoIndex += 1;
          Audio.playChime(587.33, 0.1);
          Abacus.setValue(COLUMN_DEMOS[state.demoIndex].defaultValue, { silent: true });
          renderCurrentQuestion();
        }
      });
    }

    if (els.tabExploreMode) {
      els.tabExploreMode.addEventListener('click', () => {
        Audio.playChime(523.25, 0.1);
        setMode('explore');
      });
    }

    if (els.btnToggleHint) {
      els.btnToggleHint.addEventListener('click', () => {
        state.hintExpanded = !state.hintExpanded;
        Audio.playChime(587.33, 0.08);
        renderVisualHint();
      });
    }

    if (els.btnCheckAnswer) {
      els.btnCheckAnswer.addEventListener('click', checkCurrentAnswer);
    }

    if (els.btnNextQuestion) {
      els.btnNextQuestion.addEventListener('click', () => {
        Audio.playChime(659.25, 0.12);
        advanceQuestion();
      });
    }

    if (els.btnPlayAgain) {
      els.btnPlayAgain.addEventListener('click', () => {
        Audio.playChime(659.25, 0.15);
        startNewSession(state.level);
      });
    }

    if (els.btnNextLevel) {
      els.btnNextLevel.addEventListener('click', () => {
        const nextKey = LEVEL_CONFIGS[state.level].nextLevelKey;
        if (nextKey) {
          Audio.playChime(783.99, 0.15);
          startNewSession(nextKey);
        }
      });
    }

    if (els.btnCompletionHome) {
      els.btnCompletionHome.addEventListener('click', () => {
        Audio.playChime(493.88, 0.12);
        document.getElementById('btnBackHome').click();
      });
    }

    Abacus.onChange(() => {
      if (state.level === 'columns') {
        updateLivePlaceValueReadout();
      }
      if (state.level === 'columnAccuracy' && !state.currentSolved && !state.completed) {
        renderColumnAccuracyBar();
      }
      if (state.level === 'threeNumberAdd' && !state.currentSolved && !state.completed) {
        renderThreeNumLiveBar();
      }
      if (state.mode === 'challenge' && !state.currentSolved && !state.completed) {
        hideFeedback();
      }
    });
  }

  function init() {
    cacheElements();
    bindEvents();
    startNewSession('1');
  }

  return {
    init,
    startNewSession,
    pauseStormEffects: () => syncDeclinationEnvironment(false),
    resumeStormEffects: () => {
      const isDecl =
        state.mode === 'challenge' &&
        state.level === 'declinationStorm' &&
        !state.completed;
      syncDeclinationEnvironment(isDecl);
    },
    getState: () => ({ ...state }),
  };
})();
