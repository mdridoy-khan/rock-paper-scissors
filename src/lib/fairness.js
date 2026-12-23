// Commit-reveal: the HMAC is shown before the player moves, the key after.
const encoder = new TextEncoder();

const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

/** 256 random bits as hex. */
export function generateKey() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

/** Uniform secure integer in [0, max). Rejects the biased tail of the range. */
export function secureRandomInt(max) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % max;
}

/** HMAC-SHA256 with the key used as plain text, as online HMAC tools do by default. */
export async function hmacSha256(key, message) {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message))));
}

/** The computer picks its move here, before the player can choose. */
export async function createRound(names) {
  const computerIndex = secureRandomInt(names.length);
  const key = generateKey();
  const hmac = await hmacSha256(key, names[computerIndex]);
  return Object.freeze({ computerIndex, key, hmac });
}
