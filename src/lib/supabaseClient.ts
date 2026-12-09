import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../config/adminConfig';

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (clientInstance) return clientInstance;
  if (!SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) {
    return null;
  }

  clientInstance = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: (input, init) => {
        // Use keepalive on lightweight mutation requests so outbound WhatsApp/Gumroad redirects never cancel updates
        const method = (init?.method || 'GET').toUpperCase();
        if (method !== 'GET' && method !== 'HEAD') {
          return fetch(input, { ...init, keepalive: true });
        }
        return fetch(input, init);
      },
    },
  });

  return clientInstance;
}
