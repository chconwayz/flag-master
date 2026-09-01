import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { api } from "@shared/routes";
import { z } from "zod";
import type { Flag } from "@shared/schema";
import { flags as flagsTable } from "@shared/schema";

const SEED_FLAGS: Flag[] = [
  // ===== EUROPE =====
  { code: 'fr', name: 'France', region: 'europe', difficulty: 'easy', description: 'Three vertical bands of blue, white, and red', similarTo: ['nl', 'ru', 'lu'] },
  { code: 'de', name: 'Germany', region: 'europe', difficulty: 'easy', description: 'Three horizontal bands of black, red, and gold', similarTo: ['be'] },
  { code: 'it', name: 'Italy', region: 'europe', difficulty: 'easy', description: 'Three vertical bands of green, white, and red', similarTo: ['ie', 'mx'] },
  { code: 'es', name: 'Spain', region: 'europe', difficulty: 'easy', description: 'Horizontal bands of red and yellow with the coat of arms', similarTo: [] },
  { code: 'gb', name: 'United Kingdom', region: 'europe', difficulty: 'easy', description: 'Blue field with the red cross of Saint George edged in white, superimposed on diagonal red and white crosses', similarTo: ['au', 'nz'] },
  { code: 'ch', name: 'Switzerland', region: 'europe', difficulty: 'easy', description: 'Red square field with a white cross in the center', similarTo: ['dk', 'to'] },
  { code: 'se', name: 'Sweden', region: 'europe', difficulty: 'easy', description: 'Blue field with a yellow Scandinavian cross', similarTo: ['dk', 'fi', 'no'] },
  { code: 'no', name: 'Norway', region: 'europe', difficulty: 'easy', description: 'Red field with a blue-bordered white Scandinavian cross', similarTo: ['se', 'dk', 'is'] },
  { code: 'dk', name: 'Denmark', region: 'europe', difficulty: 'easy', description: 'Red field with a white Scandinavian cross', similarTo: ['se', 'no', 'fi'] },
  { code: 'gr', name: 'Greece', region: 'europe', difficulty: 'easy', description: 'Nine horizontal stripes of blue and white with a white cross on blue canton', similarTo: ['uy'] },
  { code: 'ie', name: 'Ireland', region: 'europe', difficulty: 'medium', description: 'Three vertical bands of green, white, and orange', similarTo: ['it', 'ci'] },
  { code: 'be', name: 'Belgium', region: 'europe', difficulty: 'medium', description: 'Three vertical bands of black, yellow, and red', similarTo: ['de'] },
  { code: 'nl', name: 'Netherlands', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of red, white, and blue', similarTo: ['fr', 'ru', 'lu'] },
  { code: 'ru', name: 'Russia', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of white, blue, and red', similarTo: ['nl', 'fr', 'sk', 'si'] },
  { code: 'ua', name: 'Ukraine', region: 'europe', difficulty: 'medium', description: 'Two horizontal bands of blue and yellow', similarTo: [] },
  { code: 'pt', name: 'Portugal', region: 'europe', difficulty: 'medium', description: 'Green and red vertical bands with coat of arms on the dividing line', similarTo: [] },
  { code: 'at', name: 'Austria', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of red, white, and red', similarTo: ['pe', 'lv'] },
  { code: 'pl', name: 'Poland', region: 'europe', difficulty: 'medium', description: 'Two horizontal bands of white and red', similarTo: ['mc', 'id'] },
  { code: 'is', name: 'Iceland', region: 'europe', difficulty: 'medium', description: 'Blue field with a red-bordered white Scandinavian cross', similarTo: ['no', 'se'] },
  { code: 'fi', name: 'Finland', region: 'europe', difficulty: 'medium', description: 'White field with a blue Scandinavian cross', similarTo: ['se', 'dk'] },
  { code: 'bg', name: 'Bulgaria', region: 'europe', difficulty: 'medium', description: 'Three horizontal bands of white, green, and red', similarTo: ['hu'] },
  { code: 'ro', name: 'Romania', region: 'europe', difficulty: 'hard', description: 'Three vertical bands of blue, yellow, and red', similarTo: ['td'] },
  { code: 'hu', name: 'Hungary', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and green', similarTo: ['bg', 'it'] },
  { code: 'hr', name: 'Croatia', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and blue with a checkered coat of arms', similarTo: ['nl', 'py'] },
  { code: 'cz', name: 'Czech Republic', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of white and red with a blue triangle at the hoist', similarTo: ['ph', 'pl'] },
  { code: 'sk', name: 'Slovakia', region: 'europe', difficulty: 'hard', description: 'White, blue, and red horizontal bands with coat of arms', similarTo: ['si', 'ru'] },
  { code: 'si', name: 'Slovenia', region: 'europe', difficulty: 'hard', description: 'White, blue, and red horizontal bands with coat of arms in canton', similarTo: ['sk', 'ru'] },
  { code: 'mc', name: 'Monaco', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of red and white', similarTo: ['pl', 'id'] },
  { code: 'lu', name: 'Luxembourg', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, white, and light blue', similarTo: ['nl'] },
  { code: 'ee', name: 'Estonia', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of blue, black, and white', similarTo: [] },
  { code: 'lv', name: 'Latvia', region: 'europe', difficulty: 'hard', description: 'Maroon field with a narrow white horizontal stripe through the center', similarTo: ['at'] },
  { code: 'lt', name: 'Lithuania', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of yellow, green, and red', similarTo: ['mm'] },
  { code: 'al', name: 'Albania', region: 'europe', difficulty: 'hard', description: 'Red field with a black double-headed eagle in the center', similarTo: ['me'] },
  { code: 'mk', name: 'North Macedonia', region: 'europe', difficulty: 'hard', description: 'Red field with a yellow sun with eight broadening rays', similarTo: [] },
  { code: 'me', name: 'Montenegro', region: 'europe', difficulty: 'hard', description: 'Red field bordered in gold with the coat of arms in the center', similarTo: ['al'] },
  { code: 'rs', name: 'Serbia', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, blue, and white with coat of arms', similarTo: ['ru', 'nl'] },
  { code: 'ba', name: 'Bosnia and Herzegovina', region: 'europe', difficulty: 'hard', description: 'Blue field with a yellow right triangle and white stars along the hypotenuse', similarTo: [] },
  { code: 'cy', name: 'Cyprus', region: 'europe', difficulty: 'hard', description: 'White field with a copper-colored map of the island and olive branches', similarTo: [] },
  { code: 'mt', name: 'Malta', region: 'europe', difficulty: 'hard', description: 'Two vertical bands of white and red with a George Cross in the canton', similarTo: [] },
  { code: 'ad', name: 'Andorra', region: 'europe', difficulty: 'hard', description: 'Three vertical bands of blue, yellow, and red with coat of arms', similarTo: ['ro', 'td', 'md'] },
  { code: 'li', name: 'Liechtenstein', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of blue and red with a gold crown in the canton', similarTo: [] },
  { code: 'sm', name: 'San Marino', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of white and light blue with the coat of arms', similarTo: [] },
  { code: 'by', name: 'Belarus', region: 'europe', difficulty: 'hard', description: 'Two horizontal bands of red and green with a red and white ornamental pattern at the hoist', similarTo: [] },
  { code: 'md', name: 'Moldova', region: 'europe', difficulty: 'hard', description: 'Three vertical bands of blue, yellow, and red with the coat of arms', similarTo: ['ro', 'ad'] },
  { code: 'ge', name: 'Georgia', region: 'europe', difficulty: 'hard', description: 'White field with a large red cross and four smaller red crosses in each quadrant', similarTo: [] },
  { code: 'am', name: 'Armenia', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of red, blue, and orange', similarTo: [] },
  { code: 'az', name: 'Azerbaijan', region: 'europe', difficulty: 'hard', description: 'Three horizontal bands of blue, red, and green with a white crescent and star', similarTo: ['tr'] },

  // ===== AMERICAS =====
  { code: 'us', name: 'United States', region: 'americas', difficulty: 'easy', description: '13 horizontal stripes of red and white with 50 stars on a blue canton', similarTo: ['lr', 'my'] },
  { code: 'ca', name: 'Canada', region: 'americas', difficulty: 'easy', description: 'Red maple leaf on a white square between two red vertical bands', similarTo: [] },
  { code: 'br', name: 'Brazil', region: 'americas', difficulty: 'easy', description: 'Green field with a yellow rhombus and a blue starry globe', similarTo: [] },
  { code: 'ar', name: 'Argentina', region: 'americas', difficulty: 'easy', description: 'Three horizontal bands of light blue and white with the Sun of May', similarTo: [] },
  { code: 'mx', name: 'Mexico', region: 'americas', difficulty: 'easy', description: 'Vertical bands of green, white, and red with coat of arms', similarTo: ['it'] },
  { code: 'cu', name: 'Cuba', region: 'americas', difficulty: 'easy', description: 'Five blue and white horizontal stripes with a red triangle and white star', similarTo: [] },
  { code: 'jm', name: 'Jamaica', region: 'americas', difficulty: 'easy', description: 'Gold saltire cross dividing green and black triangles', similarTo: [] },
  { code: 'cl', name: 'Chile', region: 'americas', difficulty: 'medium', description: 'Two horizontal bands of white and red with a blue square and white star', similarTo: [] },
  { code: 'co', name: 'Colombia', region: 'americas', difficulty: 'medium', description: 'Horizontal bands of yellow, blue, and red with yellow being wider', similarTo: ['ec', 've'] },
  { code: 've', name: 'Venezuela', region: 'americas', difficulty: 'medium', description: 'Horizontal bands of yellow, blue, and red with an arc of stars', similarTo: ['co', 'ec'] },
  { code: 'pe', name: 'Peru', region: 'americas', difficulty: 'medium', description: 'Three vertical bands of red, white, and red', similarTo: ['at'] },
  { code: 'uy', name: 'Uruguay', region: 'americas', difficulty: 'medium', description: 'Nine horizontal stripes of white and blue with the Sun of May', similarTo: ['gr'] },
  { code: 'ec', name: 'Ecuador', region: 'americas', difficulty: 'medium', description: 'Horizontal bands of yellow, blue, and red with coat of arms', similarTo: ['co', 've'] },
  { code: 'bo', name: 'Bolivia', region: 'americas', difficulty: 'medium', description: 'Red, yellow, and green horizontal bands with coat of arms', similarTo: ['gh'] },
  { code: 'py', name: 'Paraguay', region: 'americas', difficulty: 'hard', description: 'Red, white, and blue horizontal bands with different emblems on each side', similarTo: ['nl'] },
  { code: 'cr', name: 'Costa Rica', region: 'americas', difficulty: 'hard', description: 'Blue, white, red, white, and blue horizontal bands', similarTo: ['th'] },
  { code: 'pa', name: 'Panama', region: 'americas', difficulty: 'medium', description: 'Four quarters of white with blue star, red, blue, and white with red star', similarTo: [] },
  { code: 'sv', name: 'El Salvador', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with coat of arms', similarTo: ['ni', 'hn'] },
  { code: 'hn', name: 'Honduras', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with five blue stars', similarTo: ['sv', 'ni'] },
  { code: 'ni', name: 'Nicaragua', region: 'americas', difficulty: 'hard', description: 'Blue and white horizontal bands with triangle coat of arms', similarTo: ['sv', 'hn'] },
  { code: 'gt', name: 'Guatemala', region: 'americas', difficulty: 'hard', description: 'Two light blue vertical bands flanking a white band with coat of arms', similarTo: ['sv', 'hn'] },
  { code: 'do', name: 'Dominican Republic', region: 'americas', difficulty: 'medium', description: 'White cross dividing the flag into red and blue quadrants with coat of arms', similarTo: [] },
  { code: 'ht', name: 'Haiti', region: 'americas', difficulty: 'hard', description: 'Two horizontal bands of blue and red with coat of arms on a white rectangle', similarTo: ['li'] },
  { code: 'tt', name: 'Trinidad and Tobago', region: 'americas', difficulty: 'medium', description: 'Red field with a white-edged black diagonal band from upper hoist to lower fly', similarTo: [] },
  { code: 'bs', name: 'Bahamas', region: 'americas', difficulty: 'medium', description: 'Three horizontal bands of aquamarine, gold, and aquamarine with a black triangle at hoist', similarTo: [] },
  { code: 'bb', name: 'Barbados', region: 'americas', difficulty: 'hard', description: 'Three vertical bands of ultramarine, gold, and ultramarine with a black trident head', similarTo: [] },
  { code: 'bz', name: 'Belize', region: 'americas', difficulty: 'hard', description: 'Blue field with red stripes at top and bottom and a circular coat of arms', similarTo: [] },
  { code: 'gy', name: 'Guyana', region: 'americas', difficulty: 'hard', description: 'Green field with a red triangle over a black triangle and a yellow arrow shape', similarTo: [] },
  { code: 'sr', name: 'Suriname', region: 'americas', difficulty: 'hard', description: 'Five horizontal bands of green, white, red, white, and green with a yellow star', similarTo: [] },
  { code: 'ag', name: 'Antigua and Barbuda', region: 'americas', difficulty: 'hard', description: 'Red field with an inverted triangle of black, blue, and white with a yellow sun', similarTo: [] },
  { code: 'dm', name: 'Dominica', region: 'americas', difficulty: 'hard', description: 'Green field with a cross of yellow, black, and white stripes and a red disc with a sisserou parrot', similarTo: [] },
  { code: 'gd', name: 'Grenada', region: 'americas', difficulty: 'hard', description: 'Red border with stars, diagonal yellow and green triangles, and a nutmeg symbol', similarTo: [] },
  { code: 'kn', name: 'Saint Kitts and Nevis', region: 'americas', difficulty: 'hard', description: 'Diagonal bands of green and red separated by a black band with two white stars', similarTo: [] },
  { code: 'lc', name: 'Saint Lucia', region: 'americas', difficulty: 'hard', description: 'Cerulean blue field with a golden triangle before a black arrowhead shape', similarTo: [] },
  { code: 'vc', name: 'Saint Vincent and the Grenadines', region: 'americas', difficulty: 'hard', description: 'Three vertical bands of blue, yellow, and green with green diamonds on yellow', similarTo: [] },

  // ===== ASIA =====
  { code: 'jp', name: 'Japan', region: 'asia', difficulty: 'easy', description: 'White field with a central red disc', similarTo: ['bd', 'pw'] },
  { code: 'cn', name: 'China', region: 'asia', difficulty: 'easy', description: 'Red field with five golden stars in the canton', similarTo: ['vn'] },
  { code: 'in', name: 'India', region: 'asia', difficulty: 'easy', description: 'Saffron, white, and green bands with a blue wheel (Ashoka Chakra)', similarTo: [] },
  { code: 'kr', name: 'South Korea', region: 'asia', difficulty: 'easy', description: 'White field with a red and blue taegeuk and four black trigrams', similarTo: [] },
  { code: 'vn', name: 'Vietnam', region: 'asia', difficulty: 'easy', description: 'Red field with a large central yellow star', similarTo: ['cn'] },
  { code: 'sa', name: 'Saudi Arabia', region: 'asia', difficulty: 'easy', description: 'Green field with Arabic inscription and a sword in white', similarTo: [] },
  { code: 'il', name: 'Israel', region: 'asia', difficulty: 'easy', description: 'White field with two blue stripes and the Star of David', similarTo: [] },
  { code: 'tr', name: 'Turkey', region: 'asia', difficulty: 'easy', description: 'Red field with a white crescent and star', similarTo: ['tn'] },
  { code: 'th', name: 'Thailand', region: 'asia', difficulty: 'medium', description: 'Five horizontal stripes of red, white, blue, white, and red', similarTo: ['cr'] },
  { code: 'id', name: 'Indonesia', region: 'asia', difficulty: 'medium', description: 'Two horizontal bands of red and white', similarTo: ['pl', 'mc'] },
  { code: 'my', name: 'Malaysia', region: 'asia', difficulty: 'medium', description: '14 red and white stripes with a blue canton and yellow crescent and star', similarTo: ['us', 'lr'] },
  { code: 'ph', name: 'Philippines', region: 'asia', difficulty: 'medium', description: 'Blue and red horizontal bands with a white triangle, golden sun, and stars', similarTo: ['cz'] },
  { code: 'sg', name: 'Singapore', region: 'asia', difficulty: 'medium', description: 'Red and white horizontal bands with a white crescent and five stars', similarTo: ['id', 'pl'] },
  { code: 'pk', name: 'Pakistan', region: 'asia', difficulty: 'medium', description: 'Green field with white crescent and star, and white vertical band at hoist', similarTo: ['tr'] },
  { code: 'ae', name: 'United Arab Emirates', region: 'asia', difficulty: 'medium', description: 'Green, white, and black horizontal bands with a red vertical band at hoist', similarTo: ['kw', 'jo'] },
  { code: 'ir', name: 'Iran', region: 'asia', difficulty: 'medium', description: 'Three horizontal bands of green, white, and red with emblem and Kufic script', similarTo: [] },
  { code: 'iq', name: 'Iraq', region: 'asia', difficulty: 'medium', description: 'Three horizontal bands of red, white, and black with green Arabic script', similarTo: ['eg', 'sy', 'ye'] },
  { code: 'bd', name: 'Bangladesh', region: 'asia', difficulty: 'medium', description: 'Green field with a red disc offset to the hoist', similarTo: ['jp', 'pw'] },
  { code: 'kp', name: 'North Korea', region: 'asia', difficulty: 'medium', description: 'Blue, red, and white horizontal bands with a red star on a white disc', similarTo: [] },
  { code: 'af', name: 'Afghanistan', region: 'asia', difficulty: 'medium', description: 'Three vertical bands of black, red, and green with a white emblem', similarTo: [] },
  { code: 'jo', name: 'Jordan', region: 'asia', difficulty: 'medium', description: 'Three horizontal bands of black, white, and green with a red triangle and white star', similarTo: ['ps', 'sd'] },
  { code: 'kw', name: 'Kuwait', region: 'asia', difficulty: 'medium', description: 'Three horizontal bands of green, white, and red with a black trapezoid at hoist', similarTo: ['ae', 'jo'] },
  { code: 'lb', name: 'Lebanon', region: 'asia', difficulty: 'medium', description: 'Red and white horizontal bands with a green cedar tree in the center', similarTo: [] },
  { code: 'la', name: 'Laos', region: 'asia', difficulty: 'hard', description: 'Red, blue, and red horizontal bands with a white disc in center', similarTo: ['kh'] },
  { code: 'kh', name: 'Cambodia', region: 'asia', difficulty: 'hard', description: 'Blue and red horizontal bands with a white image of Angkor Wat', similarTo: ['la'] },
  { code: 'np', name: 'Nepal', region: 'asia', difficulty: 'medium', description: 'Non-rectangular flag with two stacked triangular pennons bearing moon and sun symbols', similarTo: [] },
  { code: 'mn', name: 'Mongolia', region: 'asia', difficulty: 'hard', description: 'Red and blue vertical bands with the Soyombo symbol in gold', similarTo: [] },
  { code: 'mm', name: 'Myanmar', region: 'asia', difficulty: 'hard', description: 'Yellow, green, and red horizontal bands with a large white star', similarTo: ['lt'] },
  { code: 'lk', name: 'Sri Lanka', region: 'asia', difficulty: 'hard', description: 'Maroon field with a golden lion holding a sword, green and orange vertical bands at hoist', similarTo: [] },
  { code: 'bn', name: 'Brunei', region: 'asia', difficulty: 'hard', description: 'Yellow field with white and black diagonal stripes and a red crest', similarTo: [] },
  { code: 'bt', name: 'Bhutan', region: 'asia', difficulty: 'hard', description: 'Diagonally divided yellow and orange with a white dragon in the center', similarTo: [] },
  { code: 'mv', name: 'Maldives', region: 'asia', difficulty: 'hard', description: 'Red field with a green rectangle and a white crescent', similarTo: [] },
  { code: 'kz', name: 'Kazakhstan', region: 'asia', difficulty: 'medium', description: 'Sky blue field with a golden sun and soaring eagle, ornamental band at hoist', similarTo: [] },
  { code: 'uz', name: 'Uzbekistan', region: 'asia', difficulty: 'hard', description: 'Three horizontal bands of blue, white, and green with red fimbriations and a crescent with stars', similarTo: [] },
  { code: 'kg', name: 'Kyrgyzstan', region: 'asia', difficulty: 'hard', description: 'Red field with a yellow sun containing a tunduk symbol', similarTo: [] },
  { code: 'tj', name: 'Tajikistan', region: 'asia', difficulty: 'hard', description: 'Three horizontal bands of red, white, and green with a crown and stars', similarTo: ['hu'] },
  { code: 'tm', name: 'Turkmenistan', region: 'asia', difficulty: 'hard', description: 'Green field with a vertical carpet stripe, white crescent and five stars', similarTo: [] },
  { code: 'bh', name: 'Bahrain', region: 'asia', difficulty: 'hard', description: 'Red field with a white serrated band on the hoist side', similarTo: ['qa'] },
  { code: 'qa', name: 'Qatar', region: 'asia', difficulty: 'hard', description: 'Maroon field with a broad white serrated band on the hoist side', similarTo: ['bh'] },
  { code: 'om', name: 'Oman', region: 'asia', difficulty: 'hard', description: 'Three horizontal bands of white, red, and green with a red vertical band at hoist bearing the national emblem', similarTo: [] },
  { code: 'ye', name: 'Yemen', region: 'asia', difficulty: 'hard', description: 'Three horizontal bands of red, white, and black', similarTo: ['eg', 'sy', 'iq'] },
  { code: 'sy', name: 'Syria', region: 'asia', difficulty: 'hard', description: 'Three horizontal bands of red, white, and black with two green stars', similarTo: ['eg', 'ye', 'iq'] },
  { code: 'tl', name: 'Timor-Leste', region: 'asia', difficulty: 'hard', description: 'Red field with black and yellow triangles at the hoist and a white star', similarTo: [] },

  // ===== AFRICA =====
  { code: 'za', name: 'South Africa', region: 'africa', difficulty: 'easy', description: 'Six colors in a Y-shaped pattern: red, blue, green, yellow, black, and white', similarTo: [] },
  { code: 'eg', name: 'Egypt', region: 'africa', difficulty: 'easy', description: 'Three horizontal bands of red, white, and black with the Eagle of Saladin', similarTo: ['sy', 'ye', 'iq'] },
  { code: 'ng', name: 'Nigeria', region: 'africa', difficulty: 'easy', description: 'Three vertical bands of green, white, and green', similarTo: [] },
  { code: 'ke', name: 'Kenya', region: 'africa', difficulty: 'easy', description: 'Black, red, and green horizontal bands separated by white stripes with a Maasai shield and spears', similarTo: ['ss'] },
  { code: 'gh', name: 'Ghana', region: 'africa', difficulty: 'easy', description: 'Red, yellow, and green horizontal bands with a black star in the center', similarTo: ['gw', 'sn', 'bo'] },
  { code: 'ma', name: 'Morocco', region: 'africa', difficulty: 'easy', description: 'Red field with a green pentagram (five-pointed star)', similarTo: [] },
  { code: 'et', name: 'Ethiopia', region: 'africa', difficulty: 'easy', description: 'Green, yellow, and red horizontal bands with a blue disc and yellow star', similarTo: ['gh', 'bo'] },
  { code: 'tz', name: 'Tanzania', region: 'africa', difficulty: 'medium', description: 'Green and blue fields divided by a black diagonal stripe bordered in yellow', similarTo: [] },
  { code: 'sn', name: 'Senegal', region: 'africa', difficulty: 'medium', description: 'Green, yellow, and red vertical bands with a green star on the yellow band', similarTo: ['ml', 'gn', 'cm'] },
  { code: 'ci', name: 'Ivory Coast', region: 'africa', difficulty: 'medium', description: 'Three vertical bands of orange, white, and green', similarTo: ['ie'] },
  { code: 'gn', name: 'Guinea', region: 'africa', difficulty: 'medium', description: 'Three vertical bands of red, yellow, and green', similarTo: ['ml', 'sn'] },
  { code: 'ml', name: 'Mali', region: 'africa', difficulty: 'medium', description: 'Three vertical bands of green, yellow, and red', similarTo: ['gn', 'sn'] },
  { code: 'td', name: 'Chad', region: 'africa', difficulty: 'medium', description: 'Three vertical bands of blue, yellow, and red', similarTo: ['ro'] },
  { code: 'cm', name: 'Cameroon', region: 'africa', difficulty: 'medium', description: 'Three vertical bands of green, red, and yellow with a yellow star on the red band', similarTo: ['sn', 'ml'] },
  { code: 'dz', name: 'Algeria', region: 'africa', difficulty: 'medium', description: 'Two vertical bands of green and white with a red crescent and star', similarTo: ['pk'] },
  { code: 'ao', name: 'Angola', region: 'africa', difficulty: 'medium', description: 'Two horizontal bands of red and black with a yellow machete, gear, and star', similarTo: [] },
  { code: 'bj', name: 'Benin', region: 'africa', difficulty: 'medium', description: 'Green vertical band at hoist with yellow and red horizontal bands', similarTo: [] },
  { code: 'bw', name: 'Botswana', region: 'africa', difficulty: 'medium', description: 'Light blue field with a black horizontal band bordered in white', similarTo: [] },
  { code: 'bf', name: 'Burkina Faso', region: 'africa', difficulty: 'medium', description: 'Two horizontal bands of red and green with a yellow star in the center', similarTo: [] },
  { code: 'bi', name: 'Burundi', region: 'africa', difficulty: 'medium', description: 'White saltire dividing red and green sections with a white disc and three red stars', similarTo: [] },
  { code: 'cv', name: 'Cabo Verde', region: 'africa', difficulty: 'hard', description: 'Blue field with red and white stripes near the bottom and a circle of ten yellow stars', similarTo: [] },
  { code: 'cf', name: 'Central African Republic', region: 'africa', difficulty: 'hard', description: 'Four horizontal bands of blue, white, green, and yellow with a red vertical stripe and yellow star', similarTo: [] },
  { code: 'km', name: 'Comoros', region: 'africa', difficulty: 'hard', description: 'Four horizontal bands of yellow, white, red, and blue with a green triangle and white crescent with stars', similarTo: [] },
  { code: 'cg', name: 'Republic of the Congo', region: 'africa', difficulty: 'medium', description: 'Diagonal bands of green, yellow, and red from lower hoist to upper fly', similarTo: [] },
  { code: 'cd', name: 'Democratic Republic of the Congo', region: 'africa', difficulty: 'medium', description: 'Sky blue field with a red diagonal stripe bordered in yellow and a yellow star in the canton', similarTo: [] },
  { code: 'dj', name: 'Djibouti', region: 'africa', difficulty: 'hard', description: 'Light blue and green horizontal bands with a white triangle at the hoist bearing a red star', similarTo: [] },
  { code: 'gq', name: 'Equatorial Guinea', region: 'africa', difficulty: 'hard', description: 'Three horizontal bands of green, white, and red with a blue triangle and coat of arms', similarTo: [] },
  { code: 'er', name: 'Eritrea', region: 'africa', difficulty: 'hard', description: 'Red triangle at hoist over green and blue triangles with a golden olive wreath', similarTo: [] },
  { code: 'sz', name: 'Eswatini', region: 'africa', difficulty: 'hard', description: 'Blue, yellow, and red horizontal bands with a black and white Nguni shield and spears', similarTo: [] },
  { code: 'ga', name: 'Gabon', region: 'africa', difficulty: 'medium', description: 'Three horizontal bands of green, yellow, and blue', similarTo: [] },
  { code: 'gm', name: 'Gambia', region: 'africa', difficulty: 'hard', description: 'Three horizontal bands of red, blue bordered by white stripes, and green', similarTo: [] },
  { code: 'gw', name: 'Guinea-Bissau', region: 'africa', difficulty: 'medium', description: 'Red vertical band at hoist with a black star, yellow and green horizontal bands', similarTo: ['gh'] },
  { code: 'ls', name: 'Lesotho', region: 'africa', difficulty: 'medium', description: 'Three horizontal bands of blue, white, and green with a black mokorotlo hat', similarTo: [] },
  { code: 'lr', name: 'Liberia', region: 'africa', difficulty: 'medium', description: 'Eleven red and white horizontal stripes with a blue canton and white star', similarTo: ['us', 'my'] },
  { code: 'ly', name: 'Libya', region: 'africa', difficulty: 'medium', description: 'Three horizontal bands of red, black, and green with a white crescent and star', similarTo: [] },
  { code: 'mg', name: 'Madagascar', region: 'africa', difficulty: 'medium', description: 'White vertical band at hoist with red and green horizontal bands', similarTo: [] },
  { code: 'mw', name: 'Malawi', region: 'africa', difficulty: 'medium', description: 'Three horizontal bands of black, red, and green with a red rising sun', similarTo: [] },
  { code: 'mr', name: 'Mauritania', region: 'africa', difficulty: 'hard', description: 'Green field with a gold crescent and star, red stripes at top and bottom', similarTo: [] },
  { code: 'mu', name: 'Mauritius', region: 'africa', difficulty: 'hard', description: 'Four horizontal bands of red, blue, yellow, and green', similarTo: [] },
  { code: 'mz', name: 'Mozambique', region: 'africa', difficulty: 'medium', description: 'Green, black, and yellow horizontal bands with red triangle at hoist bearing an AK-47 and book', similarTo: [] },
  { code: 'na', name: 'Namibia', region: 'africa', difficulty: 'medium', description: 'Diagonal bands of blue, red, and green with a yellow sun in the canton', similarTo: [] },
  { code: 'ne', name: 'Niger', region: 'africa', difficulty: 'medium', description: 'Three horizontal bands of orange, white, and green with an orange circle in the center', similarTo: ['in'] },
  { code: 'rw', name: 'Rwanda', region: 'africa', difficulty: 'medium', description: 'Blue, yellow, and green horizontal bands with a sun in the upper right', similarTo: [] },
  { code: 'st', name: 'Sao Tome and Principe', region: 'africa', difficulty: 'hard', description: 'Green, yellow, and green horizontal bands with red triangle and two black stars', similarTo: [] },
  { code: 'sc', name: 'Seychelles', region: 'africa', difficulty: 'hard', description: 'Five oblique bands of blue, yellow, red, white, and green radiating from the bottom hoist corner', similarTo: [] },
  { code: 'sl', name: 'Sierra Leone', region: 'africa', difficulty: 'medium', description: 'Three horizontal bands of green, white, and blue', similarTo: [] },
  { code: 'so', name: 'Somalia', region: 'africa', difficulty: 'hard', description: 'Light blue field with a white five-pointed star in the center', similarTo: [] },
  { code: 'ss', name: 'South Sudan', region: 'africa', difficulty: 'hard', description: 'Black, red, and green horizontal bands separated by white with a blue triangle and yellow star', similarTo: ['ke', 'sd'] },
  { code: 'sd', name: 'Sudan', region: 'africa', difficulty: 'medium', description: 'Three horizontal bands of red, white, and black with a green triangle at the hoist', similarTo: ['jo', 'ps'] },
  { code: 'tg', name: 'Togo', region: 'africa', difficulty: 'medium', description: 'Five horizontal bands of green and yellow with a red canton and white star', similarTo: ['lr'] },
  { code: 'tn', name: 'Tunisia', region: 'africa', difficulty: 'hard', description: 'Red field with a white disc containing a red crescent and star', similarTo: ['tr'] },
  { code: 'ug', name: 'Uganda', region: 'africa', difficulty: 'medium', description: 'Six horizontal bands of black, yellow, and red repeated with a white disc and grey crowned crane', similarTo: [] },
  { code: 'zm', name: 'Zambia', region: 'africa', difficulty: 'medium', description: 'Green field with an orange eagle and vertical bands of red, black, and orange in the lower fly', similarTo: [] },
  { code: 'zw', name: 'Zimbabwe', region: 'africa', difficulty: 'medium', description: 'Seven horizontal stripes with a white triangle, red star, and Zimbabwe Bird', similarTo: [] },

  // ===== OCEANIA =====
  { code: 'au', name: 'Australia', region: 'oceania', difficulty: 'easy', description: 'Blue field with Union Jack in canton, white Commonwealth Star, and Southern Cross', similarTo: ['nz'] },
  { code: 'nz', name: 'New Zealand', region: 'oceania', difficulty: 'medium', description: 'Blue field with Union Jack in canton and four red stars with white borders', similarTo: ['au'] },
  { code: 'fj', name: 'Fiji', region: 'oceania', difficulty: 'hard', description: 'Light blue field with Union Jack in canton and shield on the fly', similarTo: ['tv'] },
  { code: 'pg', name: 'Papua New Guinea', region: 'oceania', difficulty: 'medium', description: 'Diagonally divided red and black with a bird of paradise and Southern Cross', similarTo: [] },
  { code: 'ws', name: 'Samoa', region: 'oceania', difficulty: 'medium', description: 'Red field with a blue canton containing the Southern Cross in white', similarTo: ['nz'] },
  { code: 'to', name: 'Tonga', region: 'oceania', difficulty: 'medium', description: 'Red field with a white canton containing a red cross', similarTo: ['ch'] },
  { code: 'pw', name: 'Palau', region: 'oceania', difficulty: 'hard', description: 'Light blue field with a yellow disc offset to the hoist', similarTo: ['bd', 'jp'] },
  { code: 'sb', name: 'Solomon Islands', region: 'oceania', difficulty: 'medium', description: 'Diagonally divided blue and green with a yellow stripe and five white stars', similarTo: [] },
  { code: 'vu', name: 'Vanuatu', region: 'oceania', difficulty: 'medium', description: 'Red and green horizontal bands with black triangle at hoist and yellow Y-shape with boar tusk emblem', similarTo: [] },
  { code: 'ki', name: 'Kiribati', region: 'oceania', difficulty: 'medium', description: 'Red upper half with golden frigate bird over a rising sun, blue and white wavy lower half', similarTo: [] },
  { code: 'mh', name: 'Marshall Islands', region: 'oceania', difficulty: 'medium', description: 'Blue field with two diagonal bands of orange and white radiating from the lower hoist with a white star', similarTo: [] },
  { code: 'fm', name: 'Micronesia', region: 'oceania', difficulty: 'hard', description: 'Light blue field with four white stars arranged in a diamond', similarTo: [] },
  { code: 'nr', name: 'Nauru', region: 'oceania', difficulty: 'hard', description: 'Blue field with a narrow gold horizontal stripe and a white twelve-pointed star below', similarTo: [] },
  { code: 'tv', name: 'Tuvalu', region: 'oceania', difficulty: 'hard', description: 'Light blue field with Union Jack in canton and nine yellow stars', similarTo: ['fj'] },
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

  // === Seed flags into database if fewer than 193 ===
  const flagCount = await storage.getFlagCount();
  if (flagCount < 193) {
    if (db) {
      try {
        await db.delete(flagsTable);
      } catch (err) {
        console.warn("Could not clear flags table:", err);
      }
    }
    console.log('Seeding complete flags database...');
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
