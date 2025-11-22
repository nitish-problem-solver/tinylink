import { nanoid } from "nanoid";

export function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function generateCode(customCode) {
  if (customCode) return customCode;
  return nanoid(7).replace(/[^A-Za-z0-9]/g, "");
}
