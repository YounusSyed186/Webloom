import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

function readLocalEnvOverrides(): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const raw = fs.readFileSync(envPath, 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        result[key] = val;
      }
    }
  } catch {}
  return result;
}

const localOverrides = readLocalEnvOverrides();

export const supabaseUrl =
  localOverrides.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  'https://placeholder.supabase.co';

export const supabasePublishableKey =
  localOverrides.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

const supabaseSecretKey =
  localOverrides.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  '';

/**
 * Supabase Administrative Client (Server-side only)
 * Uses the Supabase Secret Key with elevated privileges to bypass Row Level Security.
 * WARNING: Never import or use this client in client-side / browser components.
 */
export const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
