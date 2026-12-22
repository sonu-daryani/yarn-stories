import { randomInt } from "node:crypto";
import { hmacHex } from "./crypto";

// No 0/O or 1/I/L, so codes survive being read off paper.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const RECOVERY_CODE_COUNT = 10;

export function generateRecoveryCodes(): string[] {
  return Array.from({ length: RECOVERY_CODE_COUNT }, () => {
    const chars = Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
    return `${chars.slice(0, 5)}-${chars.slice(5)}`;
  });
}

export const normalizeRecoveryCode = (input: string) => input.replace(/[\s-]/g, "").toUpperCase();

// 10 characters from a 31-symbol alphabet is about 50 bits, so a keyed hash is enough.
export const hashRecoveryCode = (secret: Buffer, input: string) => hmacHex(secret, "recovery", normalizeRecoveryCode(input));
