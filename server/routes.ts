import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import type { Flag } from "@shared/schema";

const SEED_FLAGS: Flag[] = [
  { code: 'fr', name: 'France', region: 'europe', difficulty: 'easy', description: 'Three vertical bands of blue, white, and red', similarTo: ['nl', 'ru', 'lu'] },
  { code: 'de', name: 'Germany', region: 'europe', difficulty: 'easy', description: 'Three horizontal bands of black, red, and gold', similarTo: ['be'] },
  { code: 'it', name: 'Italy', region: 'europe', difficulty: 'easy', description: 'Three vertical bands of green, white, and red', similarTo: ['ie', 'mx'] },
  { code: 'es', name: 'Spain', region: 'europe', difficulty: 'easy', description: 'Horizontal bands of red and yellow with the coat of arms', similarTo: [] },
  { code: 'gb', name: 'United Kingdom', region: 'europe', difficulty: 'easy', description: 'Blue field with the red cross of Saint George edged in white', similarTo: ['au', 'nz'] },
  { code: 'ie', name: 'Ireland', region: 'europe', difficulty: 'medium', description: 'Three vertical bands of green, white, and orange', similarTo: ['it', 'ci'] },
  { code: 'be', name: 'Belgium', region: 'europe', difficulty: 'medium', description: 'Three vertical bands of black, yellow, and red', similarTo: ['de'] },
  { code: 'nl', name: 'Netherlands', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of red, white, and blue', similarTo: ['fr', 'ru', 'lu'] },
  { code: 'ru', name: 'Russia', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of white, blue, and red', similarTo: ['nl', 'fr', 'sk', 'si'] },
  { code: 'ua', name: 'Ukraine', region: 'europe', difficulty: 'medium', description: 'Two horizontal bands of blue and yellow', similarTo: [] },
  { code: 'lu', name: 'Luxembourg', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and light blue', similarTo: ['nl'] },
  { code: 'sk', name: 'Slovakia', region: 'europe', difficulty: 'hard', description: 'White, blue, and red horizontal bands with coat of arms', similarTo: ['si', 'ru'] },
  { code: 'si', name: 'Slovenia', region: 'europe', difficulty: 'hard', description: 'White, blue, and red horizontal bands with coat of arms in canton', similarTo: ['sk', 'ru'] },
  { code: 'mc', name: 'Monaco', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of red and white', similarTo: ['pl', 'id'] },
  { code: 'pl', name: 'Poland', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of white and red', similarTo: ['mc', 'id'] },
  { code: 'se', name: 'Sweden', region: 'europe', difficulty: 'medium', description: 'Blue field with a yellow Scandinavian cross', similarTo: ['dk', 'fi', 'no'] },
  { code: 'no', name: 'Norway', region: 'europe', difficulty: 'medium', description: 'Red field with a blue-bordered white Scandinavian cross', similarTo: ['se', 'dk', 'is'] },
  { code: 'dk', name: 'Denmark', region: 'europe', difficulty: 'medium', description: 'Red field with a white Scandinavian cross', similarTo: ['se', 'no', 'fi'] },
  { code: 'fi', name: 'Finland', region: 'europe', difficulty: 'hard', description: 'White field with a blue Scandinavian cross', similarTo: ['se', 'dk'] },
  { code: 'pt', name: 'Portugal', region: 'europe', difficulty: 'medium', description: 'Green and red vertical bands with coat of arms on the dividing line', similarTo: [] },
  { code: 'gr', name: 'Greece', region: 'europe', difficulty: 'medium', description: 'Nine horizontal stripes of blue and white with a white cross on blue canton', similarTo: ['uy'] },
  { code: 'ch', name: 'Switzerland', region: 'europe', difficulty: 'easy', description: 'Red square field with a white cross in the center', similarTo: ['dk', 'to'] },
  { code: 'at', name: 'Austria', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and red', similarTo: ['pe', 'lv'] },
  { code: 'cz', name: 'Czech Republic', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of white and red with a blue triangle at the hoist', similarTo: ['ph', 'pl'] },
  { code: 'ro', name: 'Romania', region: 'europe', difficulty: 'hard', description: 'Three vertical bands of blue, yellow, and red', similarTo: ['td'] },
  { code: 'hu', name: 'Hungary', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and green', similarTo: ['bg', 'it'] },
  { code: 'hr', name: 'Croatia', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and blue with a checkered coat of arms', similarTo: ['nl', 'py'] },
  { code: 'us', name: 'United States', region: 'americas', difficulty: 'easy', description: '13 horizontal stripes and 50 stars on a blue canton', similarTo: ['lr', 'my'] },
  { code: 'ca', name: 'Canada', region: 'americas', difficulty: 'easy', description: 'Red maple leaf on a white square between two red vertical bands', similarTo: [] },
  { code: 'br', name: 'Brazil', region: 'americas', difficulty: 'easy', description: 'Green field with a yellow rhombus and a blue starry globe', similarTo: [] },
  { code: 'ar', name: 'Argentina', region: 'americas', difficulty: 'easy', description: 'Three horizontal bands of light blue and white with the Sun of May', similarTo: [] },
  { code: 'mx', name: 'Mexico', region: 'americas', difficulty: 'easy', description: 'Vertical bands of green, white, and red with coat of arms', similarTo: ['it'] },
  { code: 'cl', name: 'Chile', region: 'americas', difficulty: 'medium', description: 'Two horizontal bands of white and red with a blue square and white star', similarTo: [] },
  { code: 'co', name: 'Colombia', region: 'americas', difficulty: 'medium', description: 'Horizontal bands of yellow, blue, and red', similarTo: ['ec', 've'] },
  { code: 've', name: 'Venezuela', region: 'americas', difficulty: 'medium', description: 'Horizontal bands of yellow, blue, and red with an arc of stars', similarTo: ['co', 'ec'] },
  { code: 'pe', name: 'Peru', region: 'americas', difficulty: 'medium', description: 'Three vertical bands of red, white, and red', similarTo: ['at'] },
  { code: 'uy', name: 'Uruguay', region: 'americas', difficulty: 'medium', description: 'Nine horizontal stripes of white and blue with the Sun of May', similarTo: ['gr'] },
  { code: 'cu', name: 'Cuba', region: 'americas', difficulty: 'medium', description: 'Five blue and white horizontal stripes with a red triangle and white star', similarTo: ['pr'] },
  { code: 'jm', name: 'Jamaica', region: 'americas', difficulty: 'medium', description: 'Gold saltire cross dividing green and black triangles', similarTo: [] },
  { code: 'ec', name: 'Ecuador', region: 'americas', difficulty: 'hard', description: 'Horizontal bands of yellow, blue, and red with coat of arms', similarTo: ['co', 've'] },
  { code: 'py', name: 'Paraguay', region: 'americas', difficulty: 'hard', description: 'Red, white, and blue horizontal bands with different emblems on each side', similarTo: ['nl'] },
  { code: 'sv', name: 'El Salvador', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with coat of arms', similarTo: ['ni', 'hn'] },
  { code: 'hn', name: 'Honduras', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with five stars', similarTo: ['sv', 'ni'] },
  { code: 'ni', name: 'Nicaragua', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with triangle coat of arms', similarTo: ['sv', 'hn'] },
  { code: 'bo', name: 'Bolivia', region: 'americas', difficulty: 'hard', description: 'Red, yellow, and green horizontal bands with coat of arms', similarTo: ['gh'] },
  { code: 'cr', name: 'Costa Rica', region: 'americas', difficulty: 'hard', description: 'Blue, white, red, white, and blue horizontal bands', similarTo: ['th'] },
  { code: 'jp', name: 'Japan', region: 'asia', difficulty: 'easy', description: 'White field with a central red disc', similarTo: ['bd', 'pw'] },
  { code: 'cn', name: 'China', region: 'asia', difficulty: 'easy', description: 'Red field with five golden stars in the canton', similarTo: ['vn'] },
  { code: 'in', name: 'India', region: 'asia', difficulty: 'easy', description: 'Saffron, white, and green bands with a blue wheel (Ashoka Chakra)', similarTo: [] },
  { code: 'kr', name: 'South Korea', region: 'asia', difficulty: 'easy', description: 'White with a red and blue taegeuk and four black trigrams', similarTo: [] },
  { code: 'vn', name: 'Vietnam', region: 'asia', difficulty: 'easy', description: 'Red field with a large central yellow star', similarTo: ['cn'] },
  { code: 'th', name: 'Thailand', region: 'asia', difficulty: 'medium', description: 'Five horizontal stripes of red, white, blue, white, and red', similarTo: ['cr'] },
  { code: 'id', name: 'Indonesia', region: 'asia', difficulty: 'medium', description: 'Two horizontal bands of red and white', similarTo: ['pl', 'mc'] },
  { code: 'my', name: 'Malaysia', region: 'asia', difficulty: 'medium', description: '14 red and white stripes with a blue canton and yellow crescent/star', similarTo: ['us', 'lr'] },
  { code: 'ph', name: 'Philippines', region: 'asia', difficulty: 'medium', description: 'Blue and red bands with a white triangle and yellow sun/stars', similarTo: ['cz'] },
  { code: 'sg', name: 'Singapore', region: 'asia', difficulty: 'medium', description: 'Red and white bands with a white crescent and five stars', similarTo: ['id', 'pl'] },
  { code: 'tr', name: 'Turkey', region: 'asia', difficulty: 'medium', description: 'Red field with a white crescent and star', similarTo: ['tn'] },
  { code: 'sa', name: 'Saudi Arabia', region: 'asia', difficulty: 'medium', description: 'Green field with Arabic inscription and sword', similarTo: [] },
  { code: 'il', name: 'Israel', region: 'asia', difficulty: 'medium', description: 'White field with two blue stripes and the Star of David', similarTo: [] },
  { code: 'pk', name: 'Pakistan', region: 'asia', difficulty: 'medium', description: 'Green field with white crescent and star, and white vertical band at hoist', similarTo: ['tr'] },
  { code: 'ae', name: 'United Arab Emirates', region: 'asia', difficulty: 'medium', description: 'Green, white, and black horizontal bands with a red vertical band at hoist', similarTo: ['kw', 'jo'] },
  { code: 'bd', name: 'Bangladesh', region: 'asia', difficulty: 'hard', description: 'Green field with a red disc offset to the hoist', similarTo: ['jp', 'pw'] },
  { code: 'la', name: 'Laos', region: 'asia', difficulty: 'hard', description: 'Red, blue, and red bands with a white disc', similarTo: ['kh'] },
  { code: 'kh', name: 'Cambodia', region: 'asia', difficulty: 'hard', description: 'Blue and red bands with a white image of Angkor Wat', similarTo: ['la'] },
  { code: 'np', name: 'Nepal', region: 'asia', difficulty: 'hard', description: 'Non-rectangular flag with two pennons, moon and sun symbols', similarTo: [] },
  { code: 'mn', name: 'Mongolia', region: 'asia', difficulty: 'hard', description: 'Red and blue vertical bands with the Soyombo symbol', similarTo: [] },
  { code: 'mm', name: 'Myanmar', region: 'asia', difficulty: 'hard', description: 'Yellow, green, and red horizontal bands with a white star', similarTo: ['lt'] },
  { code: 'lk', name: 'Sri Lanka', region: 'asia', difficulty: 'hard', description: 'Maroon field with a golden lion holding a sword, green and orange vertical bands', similarTo: [] },
  { code: 'za', name: 'South Africa', region: 'africa', difficulty: 'easy', description: 'Multiple colors (red, blue, green, yellow, black, white) in a Y shape', similarTo: [] },
  { code: 'eg', name: 'Egypt', region: 'africa', difficulty: 'easy', description: 'Red, white, and black horizontal bands with the Eagle of Saladin', similarTo: ['sy', 'ye', 'iq'] },
  { code: 'ng', name: 'Nigeria', region: 'africa', difficulty: 'easy', description: 'Three vertical bands of green, white, and green', similarTo: [] },
  { code: 'ke', name: 'Kenya', region: 'africa', difficulty: 'medium', description: 'Black, red, and green bands with a Maasai shield and spears', similarTo: ['ss'] },
  { code: 'gh', name: 'Ghana', region: 'africa', difficulty: 'medium', description: 'Red, yellow, and green horizontal bands with a black star', similarTo: ['gw', 'sn'] },
  { code: 'ma', name: 'Morocco', region: 'africa', difficulty: 'medium', description: 'Red field with a green pentagram (star)', similarTo: ['vn'] },
  { code: 'et', name: 'Ethiopia', region: 'africa', difficulty: 'medium', description: 'Green, yellow, and red horizontal bands with a blue disc and star', similarTo: ['gh', 'bo'] },
  { code: 'tz', name: 'Tanzania', region: 'africa', difficulty: 'medium', description: 'Green and blue fields divided by a black diagonal stripe bordered in yellow', similarTo: [] },
  { code: 'sn', name: 'Senegal', region: 'africa', difficulty: 'hard', description: 'Green, yellow, and red vertical bands with a green star', similarTo: ['ml', 'gn'] },
  { code: 'ci', name: 'Ivory Coast', region: 'africa', difficulty: 'hard', description: 'Orange, white, and green vertical bands', similarTo: ['ie'] },
  { code: 'gn', name: 'Guinea', region: 'africa', difficulty: 'hard', description: 'Red, yellow, and green vertical bands', similarTo: ['ml'] },
  { code: 'ml', name: 'Mali', region: 'africa', difficulty: 'hard', description: 'Green, yellow, and red vertical bands', similarTo: ['gn'] },
  { code: 'td', name: 'Chad', region: 'africa', difficulty: 'hard', description: 'Blue, yellow, and red vertical bands', similarTo: ['ro'] },
  { code: 'cm', name: 'Cameroon', region: 'africa', difficulty: 'hard', description: 'Green, red, and yellow vertical bands with a yellow star', similarTo: ['sn', 'ml'] },
  { code: 'dz', name: 'Algeria', region: 'africa', difficulty: 'hard', description: 'Green and white vertical bands with a red crescent and star', similarTo: ['pk'] },
  { code: 'au', name: 'Australia', region: 'oceania', difficulty: 'easy', description: 'Blue field with Union Jack and Commonwealth Star', similarTo: ['nz'] },
  { code: 'nz', name: 'New Zealand', region: 'oceania', difficulty: 'medium', description: 'Blue field with Union Jack and four red stars', similarTo: ['au'] },
  { code: 'fj', name: 'Fiji', region: 'oceania', difficulty: 'hard', description: 'Light blue with Union Jack and shield', similarTo: ['tv'] },
  { code: 'pg', name: 'Papua New Guinea', region: 'oceania', difficulty: 'hard', description: 'Diagonally divided red and black with a bird of paradise and Southern Cross', similarTo: [] },
  { code: 'ws', name: 'Samoa', region: 'oceania', difficulty: 'hard', description: 'Red field with a blue canton containing the Southern Cross', similarTo: ['nz'] },
  { code: 'to', name: 'Tonga', region: 'oceania', difficulty: 'hard', description: 'Red field with a white canton containing a red cross', similarTo: ['ch'] },
  { code: 'pw', name: 'Palau', region: 'oceania', difficulty: 'hard', description: 'Light blue field with a yellow disc offset to the hoist', similarTo: ['bd', 'jp'] },
];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === API: List Flags ===
  app.get(api.flags.list.path, async (_req, res) => {
    try {
      const flagRecords = await storage.getFlags();
      const flagsResponse = flagRecords.map(f => ({
        code: f.code,
        name: f.name,
        region: f.region,
        difficulty: f.difficulty,
        description: f.description,
        similarTo: f.similarTo || [],
      }));
      res.json(flagsResponse);
    } catch (error) {
      console.error('Error fetching flags:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  });

  // === API: Get Game Results ===
  app.get(api.results.list.path, async (_req, res) => {
    try {
      const results = await storage.getGameResults();
      res.json(results);
    } catch (error) {
      console.error('Error fetching results:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  });

  // === API: Create Game Result ===
  app.post(api.results.create.path, async (req, res) => {
    try {
      const input = api.results.create.input.parse(req.body);
      const result = await storage.createGameResult(input);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error('Error saving result:', err);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  });

  // === Seed flags into database if empty ===
  const flagCount = await storage.getFlagCount();
  if (flagCount === 0) {
    console.log('Seeding flags database...');
    for (const flag of SEED_FLAGS) {
      await storage.createFlag({
        code: flag.code,
        name: flag.name,
        region: flag.region,
        difficulty: flag.difficulty,
        description: flag.description,
        similarTo: flag.similarTo || [],
      });
    }
    console.log(`Seeded ${SEED_FLAGS.length} flags into database.`);
  }

  // === Seed game results if empty ===
  const existingResults = await storage.getGameResults();
  if (existingResults.length === 0) {
    await storage.createGameResult({
      playerName: "FlagMaster99",
      mode: "guess-country",
      difficulty: "hard",
      region: "global",
      score: 19,
      totalQuestions: 20
    });
    await storage.createGameResult({
      playerName: "GeoWhiz",
      mode: "guess-flag",
      difficulty: "medium",
      region: "europe",
      score: 15,
      totalQuestions: 20
    });
    await storage.createGameResult({
      playerName: "Newbie",
      mode: "guess-country",
      difficulty: "easy",
      region: "americas",
      score: 12,
      totalQuestions: 20
    });
  }

  return httpServer;
}
