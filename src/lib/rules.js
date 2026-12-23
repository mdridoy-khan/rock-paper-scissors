// Moves are arranged in a circle in the order set by the player.
// Each move beats the (n - 1) / 2 moves before it and loses to the
// (n - 1) / 2 moves after it, so the relation is nontransitive.

export const MIN_MOVES = 3;
export const MAX_NAME_LENGTH = 24;

const mod = (value, n) => ((value % n) + n) % n;

/** Result for `player` against `opponent` (both are indexes). */
export function getResult(player, opponent, count) {
  const distance = mod(player - opponent, count);
  if (distance === 0) return "draw";
  return distance <= (count - 1) / 2 ? "win" : "lose";
}

/** Indexes of the moves that the move at `index` beats. */
export function beatenBy(index, count) {
  return Array.from({ length: (count - 1) / 2 }, (_, i) => mod(index - 1 - i, count));
}

const normalize = (name) => name.trim().toLowerCase();

/** Returns a list of problems; an empty list means the names are playable. */
export function validateNames(names) {
  const errors = [];
  if (names.length < MIN_MOVES) errors.push(`At least ${MIN_MOVES} moves are needed.`);
  if (names.length % 2 === 0) errors.push("The number of moves must be odd. Add or remove one more.");
  if (names.some((name) => !name.trim())) errors.push("Every move needs a name.");
  if (names.some((name) => name.trim().length > MAX_NAME_LENGTH)) {
    errors.push(`Names can have up to ${MAX_NAME_LENGTH} characters.`);
  }
  const filled = names.map(normalize).filter(Boolean);
  if (new Set(filled).size !== filled.length) errors.push("Each move needs a different name.");
  return errors;
}
