import { Tile, BoardData } from '@/types';

// Board layout: ~80 tiles across 5 acts
// Act 1: Chegada (tiles 0-11, A1)
// Act 2: Instalação (tiles 12-27, A2) — with Lisboa/Porto branch at tile 14
// Act 3: Integração (tiles 28-47, B1)
// Act 4: Vida Plena (tiles 48-67, B1-B2)
// Act 5: Cidadania (tiles 68-79, B2)

// Helper: distribute tiles along a winding path
function pos(row: number, col: number): { x: number; y: number } {
  return { x: 100 + col * 90, y: 80 + row * 90 };
}

const tiles: Tile[] = [
  // ========================
  // ACT 1: CHEGADA (Arrival) — Tiles 0-11
  // ========================
  { id: 0,  type: 'start',     act: 1, name: 'Aeroporto de Lisboa', description: 'Welcome to Portugal! Your journey begins here.', region: 'all', level: 'A1', nextTiles: [1], x: 0, y: 0 },
  { id: 1,  type: 'desafio',   act: 1, name: 'Passport Control',    description: 'Basic greetings at the border.',              region: 'all', level: 'A1', nextTiles: [2], x: 1, y: 0 },
  { id: 2,  type: 'desafio',   act: 1, name: 'Taxi Rank',           description: 'Numbers and directions.',                     region: 'all', level: 'A1', nextTiles: [3], x: 2, y: 0 },
  { id: 3,  type: 'mercado',   act: 1, name: 'Airport Shop',        description: 'Your first Portuguese purchase.',              region: 'all', level: 'A1', nextTiles: [4], x: 3, y: 0 },
  { id: 4,  type: 'desafio',   act: 1, name: 'Metro Station',       description: 'Reading signs and buying tickets.',            region: 'all', level: 'A1', nextTiles: [5], x: 4, y: 0 },
  { id: 5,  type: 'armadilha', act: 1, name: 'Lost Luggage',        description: 'Your bag is missing! Describe your belongings.', region: 'all', level: 'A1', nextTiles: [6], x: 5, y: 0 },
  { id: 6,  type: 'desafio',   act: 1, name: 'Hostel Check-in',     description: 'Checking into your first accommodation.',      region: 'all', level: 'A1', nextTiles: [7], x: 6, y: 0 },
  { id: 7,  type: 'vida',      act: 1, name: 'First Meal',          description: 'Ordering food at a local café.',               region: 'all', level: 'A1', nextTiles: [8], x: 7, y: 0 },
  { id: 8,  type: 'desafio',   act: 1, name: 'Exploring the City',  description: 'Asking for directions.',                       region: 'all', level: 'A1', nextTiles: [9], x: 8, y: 0 },
  { id: 9,  type: 'encontro',  act: 1, name: 'Fellow Expat',        description: 'Meet another newcomer. Who speaks better?',    region: 'all', level: 'A1', nextTiles: [10], x: 9, y: 0 },
  { id: 10, type: 'desafio',   act: 1, name: 'Supermarket Run',     description: 'Buying essentials.',                           region: 'all', level: 'A1', nextTiles: [11], x: 10, y: 0 },
  { id: 11, type: 'atalho',    act: 1, name: 'Portuguese Neighbour', description: 'A friendly neighbour offers to help you settle.', region: 'all', level: 'A1', nextTiles: [12], x: 11, y: 0 },

  // ========================
  // ACT 2: INSTALAÇÃO (Settling In) — Tiles 12-27
  // Branch at tile 14: Lisboa (15-20) or Porto (21-26), merge at 27
  // ========================
  { id: 12, type: 'desafio',   act: 2, name: 'SIM Card Shop',       description: 'Getting a Portuguese phone number.',            region: 'all', level: 'A2', nextTiles: [13], x: 0, y: 2 },
  { id: 13, type: 'vida',      act: 2, name: 'Apartment Hunting',   description: 'Reading rental listings.',                      region: 'all', level: 'A2', nextTiles: [14], x: 1, y: 2 },
  { id: 14, type: 'branch',    act: 2, name: 'Choose Your City',    description: 'Where will you settle?',                        region: 'all', level: 'A2', nextTiles: [15, 21], branchOptions: ['lisboa', 'porto'], x: 2, y: 2 },

  // --- Lisboa Branch (15-20) ---
  { id: 15, type: 'desafio',   act: 2, name: 'Bairro Alto',         description: 'Nightlife vocabulary.',                          region: 'lisboa', level: 'A2', nextTiles: [16], x: 3, y: 1 },
  { id: 16, type: 'mercado',   act: 2, name: 'Feira da Ladra',      description: 'Bargaining at the flea market.',                 region: 'lisboa', level: 'A2', nextTiles: [17], x: 4, y: 1 },
  { id: 17, type: 'desafio',   act: 2, name: 'Tech Startup',        description: 'Modern workplace Portuguese.',                   region: 'lisboa', level: 'A2', nextTiles: [18], x: 5, y: 1 },
  { id: 18, type: 'armadilha', act: 2, name: 'Pickpocket!',         description: 'Report a theft to the police.',                  region: 'lisboa', level: 'A2', nextTiles: [19], x: 6, y: 1 },
  { id: 19, type: 'desafio',   act: 2, name: 'Tram 28',             description: 'Public transport conversations.',                region: 'lisboa', level: 'A2', nextTiles: [20], x: 7, y: 1 },
  { id: 20, type: 'descanso',  act: 2, name: 'Miradouro View',      description: 'Rest and enjoy the view.',                       region: 'lisboa', level: 'A2', nextTiles: [27], x: 8, y: 1 },

  // --- Porto Branch (21-26) ---
  { id: 21, type: 'desafio',   act: 2, name: 'Ribeira',             description: 'Traditional commerce vocabulary.',                region: 'porto', level: 'A2', nextTiles: [22], x: 3, y: 3 },
  { id: 22, type: 'mercado',   act: 2, name: 'Mercado do Bolhão',   description: 'Food shopping in the market.',                    region: 'porto', level: 'A2', nextTiles: [23], x: 4, y: 3 },
  { id: 23, type: 'vida',      act: 2, name: 'Francesinha Time',    description: 'Ordering Porto\'s famous sandwich.',              region: 'porto', level: 'A2', nextTiles: [24], x: 5, y: 3 },
  { id: 24, type: 'desafio',   act: 2, name: 'Port Wine Cellars',   description: 'Wine and food vocabulary.',                       region: 'porto', level: 'A2', nextTiles: [25], x: 6, y: 3 },
  { id: 25, type: 'encontro',  act: 2, name: 'Football Match',      description: 'Sports vocabulary duel.',                         region: 'porto', level: 'A2', nextTiles: [26], x: 7, y: 3 },
  { id: 26, type: 'desafio',   act: 2, name: 'São João Festival',   description: 'Festival and tradition words.',                   region: 'porto', level: 'A2', nextTiles: [27], x: 8, y: 3 },

  // --- Merge ---
  { id: 27, type: 'checkpoint', act: 2, name: 'NIF Office',         description: 'Getting your tax number — bureaucracy begins!',   region: 'all', level: 'A2', nextTiles: [28], x: 9, y: 2 },

  // ========================
  // ACT 3: INTEGRAÇÃO (Integration) — Tiles 28-47
  // ========================
  { id: 28, type: 'desafio',   act: 3, name: 'Job Search',          description: 'Reading job advertisements.',                     region: 'all', level: 'B1', nextTiles: [29], x: 0, y: 5 },
  { id: 29, type: 'vida',      act: 3, name: 'Job Interview',       description: 'Entrevista de emprego.',                          region: 'all', level: 'B1', nextTiles: [30], x: 1, y: 5 },
  { id: 30, type: 'desafio',   act: 3, name: 'First Day at Work',   description: 'Workplace introductions and routines.',            region: 'all', level: 'B1', nextTiles: [31], x: 2, y: 5 },
  { id: 31, type: 'mercado',   act: 3, name: 'IKEA Portugal',       description: 'Furniture and home vocabulary.',                   region: 'all', level: 'B1', nextTiles: [32], x: 3, y: 5 },
  { id: 32, type: 'desafio',   act: 3, name: 'Making Friends',      description: 'Social vocabulary and invitations.',               region: 'all', level: 'B1', nextTiles: [33], x: 4, y: 5 },
  { id: 33, type: 'encontro',  act: 3, name: 'Language Exchange',   description: 'Compete in a language exchange meetup.',            region: 'all', level: 'B1', nextTiles: [34], x: 5, y: 5 },
  { id: 34, type: 'vida',      act: 3, name: 'Dinner with Friends', description: 'Jantar com amigos.',                               region: 'all', level: 'B1', nextTiles: [35], x: 6, y: 5 },
  { id: 35, type: 'desafio',   act: 3, name: 'Health Centre',       description: 'Medical vocabulary and symptoms.',                 region: 'all', level: 'B1', nextTiles: [36], x: 7, y: 5 },
  { id: 36, type: 'armadilha', act: 3, name: 'Emergency Room',      description: 'Emergência médica!',                               region: 'all', level: 'B1', nextTiles: [37], x: 8, y: 5 },
  { id: 37, type: 'desafio',   act: 3, name: 'Bank Account',        description: 'Banking and financial terms.',                     region: 'all', level: 'B1', nextTiles: [38], x: 9, y: 5 },
  { id: 38, type: 'descanso',  act: 3, name: 'Weekend at the Beach',description: 'Rest and study.',                                  region: 'all', level: 'B1', nextTiles: [39], x: 10, y: 5 },
  { id: 39, type: 'desafio',   act: 3, name: 'Dating in Portugal',  description: 'Romantic and social register.',                    region: 'all', level: 'B1', nextTiles: [40], x: 0, y: 6 },
  { id: 40, type: 'vida',      act: 3, name: 'Romance',             description: 'You meet someone special at a café.',              region: 'all', level: 'B1', nextTiles: [41], x: 1, y: 6 },
  { id: 41, type: 'desafio',   act: 3, name: 'Portuguese TV',       description: 'Understanding telenovelas.',                       region: 'all', level: 'B1', nextTiles: [42], x: 2, y: 6 },
  { id: 42, type: 'mercado',   act: 3, name: 'Shopping Centre',     description: 'Clothes and fashion vocabulary.',                  region: 'all', level: 'B1', nextTiles: [43], x: 3, y: 6 },
  { id: 43, type: 'atalho',    act: 3, name: 'Helpful Colleague',   description: 'A colleague offers a shortcut.',                   region: 'all', level: 'B1', nextTiles: [44], x: 4, y: 6 },
  { id: 44, type: 'desafio',   act: 3, name: 'Driving in Portugal', description: 'Road signs and driving vocabulary.',               region: 'all', level: 'B1', nextTiles: [45], x: 5, y: 6 },
  { id: 45, type: 'desafio',   act: 3, name: 'Finanças',            description: 'Tax declarations and paperwork.',                  region: 'all', level: 'B1', nextTiles: [46], x: 6, y: 6 },
  { id: 46, type: 'vida',      act: 3, name: 'SEF Appointment',     description: 'Bureaucracy — residency permit.',                  region: 'all', level: 'B1', nextTiles: [47], x: 7, y: 6 },
  { id: 47, type: 'checkpoint', act: 3, name: 'Resident!',          description: 'You have your residency permit!',                  region: 'all', level: 'B1', nextTiles: [48], x: 8, y: 6 },

  // ========================
  // ACT 4: VIDA PLENA (Full Life) — Tiles 48-67
  // ========================
  { id: 48, type: 'desafio',   act: 4, name: 'Career Advancement',  description: 'Professional Portuguese.',                         region: 'all', level: 'B1', nextTiles: [49], x: 0, y: 8 },
  { id: 49, type: 'vida',      act: 4, name: 'Promotion',           description: 'Presenting at work in Portuguese.',                region: 'all', level: 'B1', nextTiles: [50], x: 1, y: 8 },
  { id: 50, type: 'desafio',   act: 4, name: 'House Buying',        description: 'Real estate vocabulary.',                          region: 'all', level: 'B1', nextTiles: [51], x: 2, y: 8 },
  { id: 51, type: 'mercado',   act: 4, name: 'Imobiliária',         description: 'Real estate agency visit.',                        region: 'all', level: 'B1', nextTiles: [52], x: 3, y: 8 },
  { id: 52, type: 'desafio',   act: 4, name: 'Legal Documents',     description: 'Legal and bureaucratic terms.',                    region: 'all', level: 'B2', nextTiles: [53], x: 4, y: 8 },
  { id: 53, type: 'armadilha', act: 4, name: 'Tax Audit',           description: 'The Finanças wants to see you.',                   region: 'all', level: 'B2', nextTiles: [54], x: 5, y: 8 },
  { id: 54, type: 'encontro',  act: 4, name: 'Business Meeting',    description: 'Formal Portuguese duel.',                          region: 'all', level: 'B2', nextTiles: [55], x: 6, y: 8 },
  { id: 55, type: 'desafio',   act: 4, name: 'Travel to Algarve',   description: 'Travel and tourism vocabulary.',                   region: 'all', level: 'B1', nextTiles: [56], x: 7, y: 8 },
  { id: 56, type: 'desafio',   act: 4, name: 'Travel to Alentejo',  description: 'Rural life and nature vocabulary.',                region: 'all', level: 'B1', nextTiles: [57], x: 8, y: 8 },
  { id: 57, type: 'vida',      act: 4, name: 'Family Visit',        description: 'Explaining Portugal to family.',                   region: 'all', level: 'B1', nextTiles: [58], x: 9, y: 8 },
  { id: 58, type: 'desafio',   act: 4, name: 'Portuguese Literature',description: 'Reading Pessoa and Saramago.',                    region: 'all', level: 'B2', nextTiles: [59], x: 10, y: 8 },
  { id: 59, type: 'desafio',   act: 4, name: 'Subjunctive Practice',description: 'The dreaded subjunctive mood.',                    region: 'all', level: 'B2', nextTiles: [60], x: 0, y: 9 },
  { id: 60, type: 'mercado',   act: 4, name: 'Investment Options',  description: 'Finance and investment vocabulary.',               region: 'all', level: 'B2', nextTiles: [61], x: 1, y: 9 },
  { id: 61, type: 'desafio',   act: 4, name: 'Portuguese Cooking',  description: 'Recipe reading and food idioms.',                  region: 'all', level: 'B1', nextTiles: [62], x: 2, y: 9 },
  { id: 62, type: 'atalho',    act: 4, name: 'Local Expert',        description: 'A local friend helps you skip ahead.',             region: 'all', level: 'B2', nextTiles: [63], x: 3, y: 9 },
  { id: 63, type: 'desafio',   act: 4, name: 'Portuguese Music',    description: 'Fado and music vocabulary.',                       region: 'all', level: 'B2', nextTiles: [64], x: 4, y: 9 },
  { id: 64, type: 'vida',      act: 4, name: 'Community Involvement',description: 'Volunteering and local events.',                  region: 'all', level: 'B1', nextTiles: [65], x: 5, y: 9 },
  { id: 65, type: 'desafio',   act: 4, name: 'Portuguese Idioms',   description: 'Common idiomatic expressions.',                    region: 'all', level: 'B2', nextTiles: [66], x: 6, y: 9 },
  { id: 66, type: 'encontro',  act: 4, name: 'Debate Night',        description: 'Express opinions on Portuguese topics.',            region: 'all', level: 'B2', nextTiles: [67], x: 7, y: 9 },
  { id: 67, type: 'checkpoint', act: 4, name: 'Long-term Resident', description: 'You\'ve built a life in Portugal!',                region: 'all', level: 'B2', nextTiles: [68], x: 8, y: 9 },

  // ========================
  // ACT 5: CIDADANIA (Citizenship) — Tiles 68-79
  // ========================
  { id: 68, type: 'desafio',   act: 5, name: 'Portuguese History',  description: '25 de Abril and the Carnation Revolution.',        region: 'all', level: 'B2', nextTiles: [69], x: 0, y: 11 },
  { id: 69, type: 'desafio',   act: 5, name: 'Age of Discovery',   description: 'Os Descobrimentos.',                                region: 'all', level: 'B2', nextTiles: [70], x: 1, y: 11 },
  { id: 70, type: 'desafio',   act: 5, name: 'National Symbols',   description: 'Flag, anthem, national heroes.',                    region: 'all', level: 'B2', nextTiles: [71], x: 2, y: 11 },
  { id: 71, type: 'armadilha', act: 5, name: 'Final Bureaucracy',   description: 'One last encounter with paperwork.',                region: 'all', level: 'B2', nextTiles: [72], x: 3, y: 11 },
  { id: 72, type: 'desafio',   act: 5, name: 'Constitution',        description: 'Basic rights and governance.',                      region: 'all', level: 'B2', nextTiles: [73], x: 4, y: 11 },
  { id: 73, type: 'vida',      act: 5, name: 'Citizenship Interview',description: 'Practice for the big test.',                       region: 'all', level: 'B2', nextTiles: [74], x: 5, y: 11 },
  { id: 74, type: 'desafio',   act: 5, name: 'Cultural Mastery',    description: 'Advanced cultural knowledge.',                      region: 'all', level: 'B2', nextTiles: [75], x: 6, y: 11 },
  { id: 75, type: 'mercado',   act: 5, name: 'Final Preparations',  description: 'Last chance to buy items.',                         region: 'all', level: 'B2', nextTiles: [76], x: 7, y: 11 },
  { id: 76, type: 'desafio',   act: 5, name: 'Portuguese Values',   description: 'Saudade, hospitalidade, humildade.',                region: 'all', level: 'B2', nextTiles: [77], x: 8, y: 11 },
  { id: 77, type: 'encontro',  act: 5, name: 'Final Duel',          description: 'Last PvP challenge before the finish.',             region: 'all', level: 'B2', nextTiles: [78], x: 9, y: 11 },
  { id: 78, type: 'descanso',  act: 5, name: 'Deep Breath',         description: 'Rest before the final test.',                       region: 'all', level: 'B2', nextTiles: [79], x: 10, y: 11 },
  { id: 79, type: 'cidadania', act: 5, name: 'Cidadania!',          description: 'The Citizenship Test awaits!',                      region: 'all', level: 'B2', nextTiles: [], x: 11, y: 11 },
];

export const boardData: BoardData = { tiles };

export default boardData;
