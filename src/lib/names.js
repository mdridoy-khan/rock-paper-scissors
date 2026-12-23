import { secureRandomInt } from "./fairness.js";

const DEFAULT_ICONS = { Rock: "✊", Paper: "✋", Scissors: "✌️" };

// Names (and their icons) offered to moves added in Settings.
const EXTRA_ICONS = {
  Fire: "🔥", Water: "🌊", Lightning: "⚡", Tornado: "🌪️", Volcano: "🌋", Comet: "☄️",
  Dragon: "🐉", Wolf: "🐺", Eagle: "🦅", Scorpion: "🦂", Shark: "🦈", Tiger: "🐯",
  Kraken: "🐙", Cobra: "🐍", Lion: "🦁", Unicorn: "🦄", Spider: "🕷️", Bat: "🦇",
  Osiris: "👁️", Anubis: "🐕", Thor: "🔨", Zeus: "🌩️", Poseidon: "🔱", Medusa: "🗿",
  Borg: "🤖", Wizard: "🔮", Vampire: "🧛", Zombie: "🧟", Ninja: "🗡️", Alien: "👽",
  Phantom: "👻", Pirate: "☠️", Samurai: "⚔️", Archer: "🏹", Guardian: "🛡️", Rocket: "🚀",
  Moon: "🌙", Sun: "☀️", Frost: "❄️", Crystal: "💎", Dynamite: "🧨", Joker: "🃏", Crown: "👑",
};
const NOUNS = Object.keys(EXTRA_ICONS);
const ADJECTIVES = [
  "Shadow", "Golden", "Iron", "Mystic", "Savage", "Silent",
  "Crimson", "Ancient", "Cosmic", "Royal", "Toxic", "Frozen",
];

/** A random name that is not in `taken`: "Osiris", then "Shadow Osiris", then "Shadow Osiris 2". */
export function randomMoveName(taken) {
  const used = new Set(taken.map((name) => name.trim().toLowerCase()));
  const pairs = ADJECTIVES.flatMap((adjective) => NOUNS.map((noun) => `${adjective} ${noun}`));

  let candidates = NOUNS;
  for (let round = 1; ; round++) {
    const free = candidates.filter((name) => !used.has(name.toLowerCase()));
    if (free.length > 0) return free[secureRandomInt(free.length)];
    candidates = round === 1 ? pairs : pairs.map((pair) => `${pair} ${round}`);
  }
}

const iconByWord = new Map(
  Object.entries({ ...DEFAULT_ICONS, ...EXTRA_ICONS }).map(([name, icon]) => [name.toLowerCase(), icon]),
);

/** An emoji for known names, otherwise the first letter. */
export function moveIcon(name) {
  const knownWord = name.toLowerCase().split(/\s+/).find((word) => iconByWord.has(word));
  if (knownWord) return iconByWord.get(knownWord);
  const [firstLetter = "?"] = name.trim();
  return firstLetter.toUpperCase();
}
