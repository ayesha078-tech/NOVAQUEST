export type Difficulty = "Easy" | "Medium" | "Hard";
export type PlanetId = "math" | "science" | "tech" | "english" | "gk";

export interface Question {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface LessonCard {
  title: string;
  body: string;
}

interface MissionBase {
  id: string;
  planet: PlanetId;
  title: string;
  description: string;
  difficulty: Difficulty;
  xp: number;
}
export interface QuizMission extends MissionBase {
  kind: "quiz";
  questions: Question[];
}
export interface LessonMission extends MissionBase {
  kind: "lesson";
  cards: LessonCard[];
}
export type Mission = QuizMission | LessonMission;

export interface Planet {
  id: PlanetId;
  name: string;
  subject: string;
  tagline: string;
  unlockXp: number;
  /** CSS gradient colours for the sphere, as oklch strings */
  colors: [string, string, string];
  icon: string;
}

export const PLANETS: Planet[] = [
  { id: "math", name: "Numeria", subject: "Mathematics", tagline: "Where numbers orbit in perfect patterns.", unlockXp: 0, colors: ["oklch(0.85 0.12 210)", "oklch(0.55 0.2 260)", "oklch(0.25 0.12 270)"], icon: "∑" },
  { id: "english", name: "Lexora", subject: "English", tagline: "A world built from words and stories.", unlockXp: 0, colors: ["oklch(0.88 0.12 340)", "oklch(0.6 0.22 330)", "oklch(0.28 0.12 320)"], icon: "Aa" },
  { id: "science", name: "Atomis", subject: "Science", tagline: "Experiments on a planet of pure energy.", unlockXp: 100, colors: ["oklch(0.9 0.15 150)", "oklch(0.6 0.17 170)", "oklch(0.25 0.08 200)"], icon: "⚛" },
  { id: "tech", name: "Circuitron", subject: "Technology", tagline: "Code, circuits and clever machines.", unlockXp: 250, colors: ["oklch(0.9 0.14 90)", "oklch(0.68 0.18 55)", "oklch(0.3 0.1 40)"], icon: "</>" },
  { id: "gk", name: "Orbis Prime", subject: "General Knowledge", tagline: "The legendary world of everything.", unlockXp: 450, colors: ["oklch(0.85 0.15 300)", "oklch(0.55 0.25 295)", "oklch(0.22 0.12 290)"], icon: "✦" },
];

export const SUBJECTS = PLANETS.map((p) => p.subject);

const q = (question: string, options: string[], answer: number, explain: string): Question => ({ q: question, options, answer, explain });

export const MISSIONS: Mission[] = [
  // Mathematics
  { id: "math-1", planet: "math", kind: "lesson", title: "Launch Pad: Order of Operations", description: "Learn the BODMAS rule that keeps every calculation on course.", difficulty: "Easy", xp: 30,
    cards: [
      { title: "Why order matters", body: "3 + 4 × 2 could be 14 or 11. Mathematicians agree on one order so everyone gets the same answer: 11." },
      { title: "BODMAS", body: "Brackets, Orders (powers and roots), Division and Multiplication (left to right), Addition and Subtraction (left to right)." },
      { title: "Try it", body: "(6 + 2) × 3 − 4 = 8 × 3 − 4 = 24 − 4 = 20. Brackets first, then multiply, then subtract." },
    ] },
  { id: "math-2", planet: "math", kind: "quiz", title: "Asteroid Arithmetic", description: "Blast through five quick-fire calculation challenges.", difficulty: "Easy", xp: 50,
    questions: [
      q("What is 7 × 8?", ["54", "56", "64", "48"], 1, "7 × 8 = 56."),
      q("What is 3 + 4 × 2?", ["14", "10", "11", "9"], 2, "Multiply first: 4 × 2 = 8, then 3 + 8 = 11."),
      q("What is 144 ÷ 12?", ["12", "14", "11", "10"], 0, "12 × 12 = 144."),
      q("What is 15% of 200?", ["15", "20", "30", "35"], 2, "10% is 20 and 5% is 10, so 15% is 30."),
      q("Which number is prime?", ["21", "27", "29", "33"], 2, "29 has no factors other than 1 and itself."),
    ] },
  { id: "math-3", planet: "math", kind: "quiz", title: "Geometry Gravity Well", description: "Navigate angles, areas and shapes to escape the gravity well.", difficulty: "Medium", xp: 80,
    questions: [
      q("The angles of a triangle add up to…", ["90°", "180°", "270°", "360°"], 1, "Interior angles of any triangle sum to 180°."),
      q("Area of a rectangle 6 cm by 4 cm?", ["10 cm²", "20 cm²", "24 cm²", "28 cm²"], 2, "Area = length × width = 24 cm²."),
      q("How many sides does a hexagon have?", ["5", "6", "7", "8"], 1, "Hexa means six."),
      q("Circumference of a circle with radius 7 (π ≈ 22/7)?", ["22", "44", "49", "154"], 1, "C = 2πr = 2 × 22/7 × 7 = 44."),
      q("An angle of 120° is…", ["Acute", "Right", "Obtuse", "Reflex"], 2, "Between 90° and 180° is obtuse."),
    ] },
  { id: "math-4", planet: "math", kind: "quiz", title: "Algebra Nebula", description: "Solve for x and decode the nebula's secret signal.", difficulty: "Hard", xp: 120,
    questions: [
      q("Solve: 2x + 5 = 17", ["x = 5", "x = 6", "x = 7", "x = 11"], 1, "2x = 12, so x = 6."),
      q("Simplify: 3(a + 4) − a", ["2a + 12", "3a + 4", "2a + 4", "4a + 12"], 0, "3a + 12 − a = 2a + 12."),
      q("If y = x², what is y when x = −3?", ["−9", "6", "9", "−6"], 2, "(−3)² = 9."),
      q("Solve: x/4 = 9", ["x = 13", "x = 2.25", "x = 36", "x = 5"], 2, "Multiply both sides by 4."),
      q("Next term: 2, 6, 18, 54, …", ["108", "162", "72", "216"], 1, "Each term is ×3."),
    ] },
  // English
  { id: "eng-1", planet: "english", kind: "lesson", title: "Word Station: Parts of Speech", description: "Meet the crew that powers every sentence.", difficulty: "Easy", xp: 30,
    cards: [
      { title: "Nouns & pronouns", body: "Nouns name people, places and things (rocket, Ayesha). Pronouns replace them (she, it, they)." },
      { title: "Verbs & adverbs", body: "Verbs show action or being (launch, is). Adverbs describe verbs: the rocket launched swiftly." },
      { title: "Adjectives", body: "Adjectives describe nouns: a glowing, distant planet. They help readers picture your world." },
    ] },
  { id: "eng-2", planet: "english", kind: "quiz", title: "Grammar Galaxy", description: "Repair five broken transmissions with perfect grammar.", difficulty: "Easy", xp: 50,
    questions: [
      q("Choose the correct sentence.", ["Their going home.", "They're going home.", "There going home.", "Theyre going home."], 1, "They're = they are."),
      q("Which word is an adjective? “The brave pilot smiled.”", ["The", "brave", "pilot", "smiled"], 1, "Brave describes the pilot."),
      q("Plural of “child”?", ["Childs", "Childes", "Children", "Childrens"], 2, "Child is irregular: children."),
      q("Past tense of “fly”?", ["Flied", "Flew", "Flown", "Flyed"], 1, "I fly, I flew, I have flown."),
      q("Which needs a capital letter?", ["planet", "monday", "rocket", "star"], 1, "Days of the week are proper nouns: Monday."),
    ] },
  { id: "eng-3", planet: "english", kind: "quiz", title: "Vocabulary Voyage", description: "Expand your word power across the stars.", difficulty: "Medium", xp: 80,
    questions: [
      q("Synonym of “enormous”?", ["Tiny", "Huge", "Quick", "Bright"], 1, "Enormous means very big."),
      q("Antonym of “ancient”?", ["Old", "Modern", "Historic", "Aged"], 1, "Modern is the opposite of ancient."),
      q("“Brave as a lion” is a…", ["Metaphor", "Simile", "Idiom", "Onomatopoeia"], 1, "A simile compares using as or like."),
      q("Which is onomatopoeia?", ["Glow", "Buzz", "Star", "Calm"], 1, "Buzz imitates a sound."),
      q("Meaning of “illuminate”?", ["To darken", "To light up", "To float", "To shrink"], 1, "Illuminate = light up."),
    ] },
  // Science
  { id: "sci-1", planet: "science", kind: "lesson", title: "Lab Briefing: States of Matter", description: "Discover how solids, liquids and gases behave.", difficulty: "Easy", xp: 30,
    cards: [
      { title: "Solids", body: "Particles are packed tightly and vibrate in place, so solids keep their shape." },
      { title: "Liquids", body: "Particles stay close but slide past each other, so liquids flow and take the shape of their container." },
      { title: "Gases", body: "Particles move fast and spread out to fill any space. Heating gives particles more energy and can change state." },
    ] },
  { id: "sci-2", planet: "science", kind: "quiz", title: "Five Science Signals", description: "Answer five science questions to restore the lab's power.", difficulty: "Easy", xp: 60,
    questions: [
      q("Which planet is known as the Red Planet?", ["Venus", "Mars", "Jupiter", "Mercury"], 1, "Iron oxide gives Mars its red colour."),
      q("Water boils at sea level at…", ["50 °C", "90 °C", "100 °C", "120 °C"], 2, "100 °C at standard pressure."),
      q("Plants make food through…", ["Respiration", "Photosynthesis", "Digestion", "Evaporation"], 1, "Using sunlight, water and carbon dioxide."),
      q("The centre of an atom is the…", ["Electron", "Nucleus", "Shell", "Molecule"], 1, "Protons and neutrons sit in the nucleus."),
      q("Which gas do humans breathe out most of (besides nitrogen)?", ["Oxygen", "Hydrogen", "Carbon dioxide", "Helium"], 2, "Exhaled air has much more CO₂ than inhaled air."),
    ] },
  { id: "sci-3", planet: "science", kind: "quiz", title: "Force Field Physics", description: "Master forces and energy to power the shield.", difficulty: "Hard", xp: 110,
    questions: [
      q("The unit of force is the…", ["Joule", "Watt", "Newton", "Pascal"], 2, "Named after Isaac Newton."),
      q("What pulls objects toward Earth?", ["Magnetism", "Friction", "Gravity", "Inertia"], 2, "Gravity attracts masses."),
      q("Speed = distance ÷ …", ["Mass", "Time", "Force", "Energy"], 1, "Speed is distance per unit time."),
      q("Light travels fastest through…", ["Water", "Glass", "A vacuum", "Air"], 2, "Nothing slows it in a vacuum."),
      q("Energy stored in a stretched spring is…", ["Kinetic", "Thermal", "Elastic potential", "Sound"], 2, "Stored by deformation."),
    ] },
  // Technology
  { id: "tech-1", planet: "tech", kind: "lesson", title: "Boot Sequence: How Computers Think", description: "Learn about input, processing, storage and output.", difficulty: "Easy", xp: 30,
    cards: [
      { title: "Input → Process → Output", body: "A keyboard sends input, the CPU processes it, and the screen shows output." },
      { title: "Binary", body: "Computers store everything as 0s and 1s called bits. 8 bits make one byte." },
      { title: "Algorithms", body: "An algorithm is a precise list of steps to solve a problem — like a recipe the computer follows." },
    ] },
  { id: "tech-2", planet: "tech", kind: "quiz", title: "Circuit Challenge", description: "Prove your tech knowledge to reboot the station.", difficulty: "Medium", xp: 80,
    questions: [
      q("CPU stands for…", ["Central Processing Unit", "Computer Power Unit", "Core Program Utility", "Central Print Unit"], 0, "The CPU is the computer's brain."),
      q("How many bits are in a byte?", ["4", "8", "16", "32"], 1, "1 byte = 8 bits."),
      q("Binary 101 equals decimal…", ["3", "5", "6", "101"], 1, "4 + 0 + 1 = 5."),
      q("Which is an output device?", ["Mouse", "Microphone", "Printer", "Scanner"], 2, "Printers produce output."),
      q("A loop in code is used to…", ["Store data", "Repeat steps", "Delete files", "Connect to Wi‑Fi"], 1, "Loops repeat instructions."),
    ] },
  { id: "tech-3", planet: "tech", kind: "quiz", title: "Cyber Safety Mission", description: "Defend the network with smart online choices.", difficulty: "Easy", xp: 60,
    questions: [
      q("The strongest password is…", ["123456", "password", "Blue!Rocket#92", "yourname"], 2, "Mix letters, symbols and numbers."),
      q("A stranger asks for your address online. You…", ["Share it", "Ignore and tell a trusted adult", "Send a photo", "Ask theirs"], 1, "Never share personal details."),
      q("Phishing is…", ["A coding language", "A trick email to steal info", "A video game", "A type of virus scan"], 1, "Phishing tries to fool you."),
      q("Two-factor authentication adds…", ["Speed", "An extra security step", "More storage", "Ads"], 1, "A second proof of identity."),
      q("Before downloading an app you should…", ["Check it's from a trusted source", "Disable antivirus", "Share your password", "Click every link"], 0, "Use official stores."),
    ] },
  // General knowledge
  { id: "gk-1", planet: "gk", kind: "quiz", title: "World Explorer Quiz", description: "Complete a knowledge quiz about our home planet.", difficulty: "Medium", xp: 80,
    questions: [
      q("The largest ocean on Earth is the…", ["Atlantic", "Indian", "Pacific", "Arctic"], 2, "The Pacific covers about a third of Earth."),
      q("How many continents are there?", ["5", "6", "7", "8"], 2, "Seven continents."),
      q("The tallest mountain above sea level is…", ["K2", "Everest", "Kilimanjaro", "Denali"], 1, "Everest, about 8,849 m."),
      q("The longest river is usually given as the…", ["Amazon", "Nile", "Yangtze", "Indus"], 1, "The Nile, about 6,650 km."),
      q("Which is the largest desert (hot)?", ["Gobi", "Kalahari", "Sahara", "Thar"], 2, "The Sahara in Africa."),
    ] },
  { id: "gk-2", planet: "gk", kind: "quiz", title: "Cosmic Trivia Finale", description: "The ultimate challenge for legendary explorers.", difficulty: "Hard", xp: 150,
    questions: [
      q("The closest star to Earth is…", ["Sirius", "Proxima Centauri", "The Sun", "Polaris"], 2, "The Sun is a star!"),
      q("How many planets are in our solar system?", ["7", "8", "9", "10"], 1, "Eight, since 2006."),
      q("Who first walked on the Moon?", ["Yuri Gagarin", "Buzz Aldrin", "Neil Armstrong", "Sally Ride"], 2, "Neil Armstrong in 1969."),
      q("The largest planet is…", ["Saturn", "Jupiter", "Neptune", "Earth"], 1, "Jupiter is a gas giant."),
      q("Light from the Sun reaches Earth in about…", ["8 seconds", "8 minutes", "8 hours", "8 days"], 1, "About 8 minutes 20 seconds."),
    ] },
];

export const AVATARS = [
  { id: "astro", emoji: "🧑‍🚀", label: "Astronaut" },
  { id: "astro-girl", emoji: "👩‍🚀", label: "Pilot" },
  { id: "alien", emoji: "👽", label: "Alien" },
  { id: "robot", emoji: "🤖", label: "Robot" },
  { id: "fox", emoji: "🦊", label: "Star Fox" },
  { id: "owl", emoji: "🦉", label: "Wise Owl" },
  { id: "dragon", emoji: "🐉", label: "Dragon" },
  { id: "unicorn", emoji: "🦄", label: "Unicorn" },
] as const;

export function avatarEmoji(id: string): string {
  return AVATARS.find((a) => a.id === id)?.emoji ?? "🧑‍🚀";
}

export function getPlanet(id: string): Planet | undefined {
  return PLANETS.find((p) => p.id === id);
}
export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id);
}
export function missionsFor(planet: PlanetId): Mission[] {
  return MISSIONS.filter((m) => m.planet === planet);
}
