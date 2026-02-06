import type { Flag, Question, Difficulty, Region, GameMode } from "@shared/schema";

export function generateQuestions(
  allFlags: Flag[],
  count: number,
  difficulty: Difficulty,
  region: Region,
  mode: GameMode
): Question[] {
  // 1. Filter by Region
  let pool = region === 'global' 
    ? allFlags 
    : allFlags.filter(f => f.region === region);
  
  // 2. Filter by Difficulty (optional - you might want to mix them or strictly filter)
  // For 'easy', we strictly use easy flags.
  // For 'medium', we mix easy and medium.
  // For 'hard', we use all.
  if (difficulty === 'easy') {
    pool = pool.filter(f => f.difficulty === 'easy');
  } else if (difficulty === 'medium') {
    pool = pool.filter(f => f.difficulty === 'easy' || f.difficulty === 'medium');
  }
  
  // Fallback if pool is too small - try to get at least some flags from the same region
  if (pool.length < count) {
    const regionFlags = allFlags.filter(f => f.region === region);
    if (regionFlags.length > 0) {
      pool = regionFlags;
    } else {
      pool = allFlags;
    }
  }

  // 3. Shuffle and pick targets
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  const selectedFlags = shuffled.slice(0, count);

  // 4. Generate Questions
  return selectedFlags.map((target, index) => {
    // Generate distractors (wrong answers)
    // Filter distractors to be from the same region if possible
    const distractors = generateDistractors(target, pool, 3);
    const options = shuffle([target, ...distractors]);

    return {
      id: index,
      type: mode,
      target,
      options,
    };
  });
}

function generateDistractors(target: Flag, allFlags: Flag[], count: number): Flag[] {
  // Prioritize similar flags if available
  const similarCodes = target.similarTo || [];
  let candidates = allFlags.filter(f => f.code !== target.code);
  
  const similarFlags = candidates.filter(f => similarCodes.includes(f.code));
  const otherFlags = candidates.filter(f => !similarCodes.includes(f.code));

  // Mix similar and random flags
  const mixedPool = [...similarFlags, ...otherFlags];
  
  // Shuffle and slice
  return mixedPool.sort(() => 0.5 - Math.random()).slice(0, count);
}

function shuffle<T>(array: T[]): T[] {
  return [...array].sort(() => 0.5 - Math.random());
}

export function getFlagUrl(code: string) {
  return `https://flagcdn.com/w640/${code.toLowerCase()}.png`;
}
