import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const keyLength = 64;

export const hashPassword = async (password: string) => {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, keyLength)) as Buffer;

  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
};

export const comparePassword = async (password: string, storedHash: string)=>{
  const [, salt , hash] = storedHash.split(":")

  if (!salt || !hash) return false;
  const storedKey = Buffer.from(hash, "hex");
  const derivedKey= (await scrypt(password, salt, keyLength)) as Buffer;

  return timingSafeEqual(storedKey, derivedKey)
  
}