import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { Flag } from "@shared/schema";

// Hardcoded flag data to serve via API
// This would ideally be in a database, but for a fixed dataset, this is efficient.
const FLAGS_DATA: Flag[] = [
  // Europe - Easy
  { code: 'fr', name: 'France', region: 'europe', difficulty: 'easy', description: 'Three vertical bands of blue, white, and red', similarTo: ['nl', 'ru', 'lu'] },
  { code: 'de', name: 'Germany', region: 'europe', difficulty: 'easy', description: 'Three horizontal bands of black, red, and gold', similarTo: ['be'] },
  { code: 'it', name: 'Italy', region: 'europe', difficulty: 'easy', description: 'Three vertical bands of green, white, and red', similarTo: ['ie', 'mx'] },
  { code: 'es', name: 'Spain', region: 'europe', difficulty: 'easy', description: 'Horizontal bands of red and yellow with the coat of arms', similarTo: [] },
  { code: 'gb', name: 'United Kingdom', region: 'europe', difficulty: 'easy', description: 'Blue field with the red cross of Saint George edged in white', similarTo: ['au', 'nz'] },
  
  // Europe - Medium
  { code: 'ie', name: 'Ireland', region: 'europe', difficulty: 'medium', description: 'Three vertical bands of green, white, and orange', similarTo: ['it', 'ci'] },
  { code: 'be', name: 'Belgium', region: 'europe', difficulty: 'medium', description: 'Three vertical bands of black, yellow, and red', similarTo: ['de'] },
  { code: 'nl', name: 'Netherlands', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of red, white, and blue', similarTo: ['fr', 'ru', 'lu'] },
  { code: 'ru', name: 'Russia', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of white, blue, and red', similarTo: ['nl', 'fr', 'sk', 'si'] },
  { code: 'ua', name: 'Ukraine', region: 'europe', difficulty: 'medium', description: 'Two horizontal bands of blue and yellow', similarTo: [] },

  // Europe - Hard
  { code: 'lu', name: 'Luxembourg', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and light blue', similarTo: ['nl'] },
  { code: 'sk', name: 'Slovakia', region: 'europe', difficulty: 'hard', description: 'White, blue, and red horizontal bands with coat of arms', similarTo: ['si', 'ru'] },
  { code: 'si', name: 'Slovenia', region: 'europe', difficulty: 'hard', description: 'White, blue, and red horizontal bands with coat of arms in canton', similarTo: ['sk', 'ru'] },
  { code: 'mc', name: 'Monaco', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of red and white', similarTo: ['pl', 'id'] },
  { code: 'pl', name: 'Poland', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of white and red', similarTo: ['mc', 'id'] },

  // Americas - Easy
  { code: 'us', name: 'United States', region: 'americas', difficulty: 'easy', description: '13 horizontal stripes and 50 stars on a blue canton', similarTo: ['lr', 'my'] },
  { code: 'ca', name: 'Canada', region: 'americas', difficulty: 'easy', description: 'Red maple leaf on a white square between two red vertical bands', similarTo: [] },
  { code: 'br', name: 'Brazil', region: 'americas', difficulty: 'easy', description: 'Green field with a yellow rhombus and a blue starry globe', similarTo: [] },
  { code: 'ar', name: 'Argentina', region: 'americas', difficulty: 'easy', description: 'Three horizontal bands of light blue and white with the Sun of May', similarTo: [] },
  { code: 'mx', name: 'Mexico', region: 'americas', difficulty: 'easy', description: 'Vertical bands of green, white, and red with coat of arms', similarTo: ['it'] },

  // Americas - Medium
  { code: 'cl', name: 'Chile', region: 'americas', difficulty: 'medium', description: 'Two horizontal bands of white and red with a blue square and white star', similarTo: ['tx'] }, // tx is texas not a country code but similar
  { code: 'co', name: 'Colombia', region: 'americas', difficulty: 'medium', description: 'Horizontal bands of yellow, blue, and red', similarTo: ['ec', 've'] },
  { code: 've', name: 'Venezuela', region: 'americas', difficulty: 'medium', description: 'Horizontal bands of yellow, blue, and red with an arc of stars', similarTo: ['co', 'ec'] },
  { code: 'pe', name: 'Peru', region: 'americas', difficulty: 'medium', description: 'Three vertical bands of red, white, and red', similarTo: ['at'] }, // at is austria
  { code: 'uy', name: 'Uruguay', region: 'americas', difficulty: 'medium', description: 'Nine horizontal stripes of white and blue with the Sun of May', similarTo: ['gr'] }, // gr is greece

  // Americas - Hard
  { code: 'ec', name: 'Ecuador', region: 'americas', difficulty: 'hard', description: 'Horizontal bands of yellow, blue, and red with coat of arms', similarTo: ['co', 've'] },
  { code: 'py', name: 'Paraguay', region: 'americas', difficulty: 'hard', description: 'Red, white, and blue horizontal bands with different emblems on each side', similarTo: ['nl'] },
  { code: 'sv', name: 'El Salvador', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with coat of arms', similarTo: ['ni', 'hn'] },
  { code: 'hn', name: 'Honduras', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with five stars', similarTo: ['sv', 'ni'] },
  { code: 'ni', name: 'Nicaragua', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with triangle coat of arms', similarTo: ['sv', 'hn'] },

  // Asia - Easy
  { code: 'jp', name: 'Japan', region: 'asia', difficulty: 'easy', description: 'White field with a central red disc', similarTo: ['bd', 'pw'] },
  { code: 'cn', name: 'China', region: 'asia', difficulty: 'easy', description: 'Red field with five golden stars in the canton', similarTo: ['vn'] },
  { code: 'in', name: 'India', region: 'asia', difficulty: 'easy', description: 'Saffron, white, and green bands with a blue wheel (Ashoka Chakra)', similarTo: ['ne'] }, // ne is niger
  { code: 'kr', name: 'South Korea', region: 'asia', difficulty: 'easy', description: 'White with a red and blue taegeuk and four black trigrams', similarTo: [] },
  { code: 'vn', name: 'Vietnam', region: 'asia', difficulty: 'easy', description: 'Red field with a large central yellow star', similarTo: ['cn'] },

  // Asia - Medium
  { code: 'th', name: 'Thailand', region: 'asia', difficulty: 'medium', description: 'Five horizontal stripes of red, white, blue, white, and red', similarTo: ['cr'] }, // cr is costa rica
  { code: 'id', name: 'Indonesia', region: 'asia', difficulty: 'medium', description: 'Two horizontal bands of red and white', similarTo: ['pl', 'mc'] },
  { code: 'my', name: 'Malaysia', region: 'asia', difficulty: 'medium', description: '14 red and white stripes with a blue canton and yellow crescent/star', similarTo: ['us', 'lr'] },
  { code: 'ph', name: 'Philippines', region: 'asia', difficulty: 'medium', description: 'Blue and red bands with a white triangle and yellow sun/stars', similarTo: ['cz'] }, // cz is czechia
  { code: 'sg', name: 'Singapore', region: 'asia', difficulty: 'medium', description: 'Red and white bands with a white crescent and five stars', similarTo: ['id', 'pl'] },

  // Asia - Hard
  { code: 'bd', name: 'Bangladesh', region: 'asia', difficulty: 'hard', description: 'Green field with a red disc offset to the hoist', similarTo: ['jp', 'pw'] },
  { code: 'la', name: 'Laos', region: 'asia', difficulty: 'hard', description: 'Red, blue, and red bands with a white disc', similarTo: ['kh'] },
  { code: 'kh', name: 'Cambodia', region: 'asia', difficulty: 'hard', description: 'Blue and red bands with a white image of Angkor Wat', similarTo: ['la'] },
  { code: 'np', name: 'Nepal', region: 'asia', difficulty: 'hard', description: 'Non-rectangular flag with two pennons, moon and sun symbols', similarTo: [] },
  { code: 'mn', name: 'Mongolia', region: 'asia', difficulty: 'hard', description: 'Red and blue vertical bands with the Soyombo symbol', similarTo: [] },

  // Africa - Easy
  { code: 'za', name: 'South Africa', region: 'africa', difficulty: 'easy', description: 'Multiple colors (red, blue, green, yellow, black, white) in a Y shape', similarTo: [] },
  { code: 'eg', name: 'Egypt', region: 'africa', difficulty: 'easy', description: 'Red, white, and black horizontal bands with the Eagle of Saladin', similarTo: ['sy', 'ye', 'iq'] },
  { code: 'ng', name: 'Nigeria', region: 'africa', difficulty: 'easy', description: 'Three vertical bands of green, white, and green', similarTo: [] },
  
  // Africa - Medium
  { code: 'ke', name: 'Kenya', region: 'africa', difficulty: 'medium', description: 'Black, red, and green bands with a Maasai shield and spears', similarTo: ['ss'] }, // ss is south sudan
  { code: 'gh', name: 'Ghana', region: 'africa', difficulty: 'medium', description: 'Red, yellow, and green horizontal bands with a black star', similarTo: ['gw', 'sn'] },
  { code: 'ma', name: 'Morocco', region: 'africa', difficulty: 'medium', description: 'Red field with a green pentagram (star)', similarTo: ['vn'] },

  // Africa - Hard
  { code: 'ci', name: 'Ivory Coast', region: 'africa', difficulty: 'hard', description: 'Orange, white, and green vertical bands', similarTo: ['ie'] },
  { code: 'gn', name: 'Guinea', region: 'africa', difficulty: 'hard', description: 'Red, yellow, and green vertical bands', similarTo: ['ml'] },
  { code: 'ml', name: 'Mali', region: 'africa', difficulty: 'hard', description: 'Green, yellow, and red vertical bands', similarTo: ['gn'] },
  { code: 'td', name: 'Chad', region: 'africa', difficulty: 'hard', description: 'Blue, yellow, and red vertical bands', similarTo: ['ro'] }, // ro is romania

  // Oceania - Easy/Medium/Hard Mix
  { code: 'au', name: 'Australia', region: 'oceania', difficulty: 'easy', description: 'Blue field with Union Jack and Commonwealth Star', similarTo: ['nz'] },
  { code: 'nz', name: 'New Zealand', region: 'oceania', difficulty: 'medium', description: 'Blue field with Union Jack and four red stars', similarTo: ['au'] },
  { code: 'fj', name: 'Fiji', region: 'oceania', difficulty: 'hard', description: 'Light blue with Union Jack and shield', similarTo: ['tv'] },

  // Rest of World / Others (sample)
  { code: 'tr', name: 'Turkey', region: 'asia', difficulty: 'medium', description: 'Red field with a white crescent and star', similarTo: ['tn'] },
  { code: 'sa', name: 'Saudi Arabia', region: 'asia', difficulty: 'medium', description: 'Green field with Arabic inscription and sword', similarTo: [] },
  { code: 'il', name: 'Israel', region: 'asia', difficulty: 'medium', description: 'White field with two blue stripes and the Star of David', similarTo: [] },
];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === API: List Flags ===
  app.get(api.flags.list.path, (_req, res) => {
    res.json(FLAGS_DATA);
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

  // Seed data function (optional, but good for initial population if empty)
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
