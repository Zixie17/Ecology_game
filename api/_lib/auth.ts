import { createHash, timingSafeEqual } from 'node:crypto';
import type { ApiRequest } from './http.js';

function sha256(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

export function getAdminPinFromRequest(req: ApiRequest): string {
  const raw = req.headers['x-admin-pin'];
  if (typeof raw === 'string') return raw.trim();
  if (Array.isArray(raw) && typeof raw[0] === 'string') return raw[0].trim();
  return '';
}

export function verifyAdminPin(pin: string): boolean {
  const expected = process.env.ADMIN_PIN?.trim() ?? '';
  if (!expected || !pin) return false;

  const actualHash = sha256(pin);
  const expectedHash = sha256(expected);
  return timingSafeEqual(actualHash, expectedHash);
}
