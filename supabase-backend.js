/* ============================================================================
   js/supabase-backend.js
   Kết nối toàn diện Frontend <-> Supabase PostgreSQL / Edge Functions / Realtime / Storage
   ============================================================================ */

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/+esm';
import { SUPABASE_CONFIG } from './config.js';
import { AuthManager } from './auth.js';
import { DatabaseService } from './database.js';
import { RealtimeManager } from './realtime.js';
import { AdminService } from './admin.js';

export function createSupabaseBackend() {
  const sb = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const realtime = new RealtimeManager(sb);
  const auth = new AuthManager(() => {
    realtime.emit('session:revoked', {});
  });
  const db = new DatabaseService(sb, auth);
  const admin = new AdminService();

  return {
    isLiveBackend: true,

    subscribeRealtime: (handler) => realtime.subscribe(handler),
    restoreSession: () => auth.refreshSession(),
    loginWithCode: (code, remember) => auth.loginWithCode(code, remember),
    logout: () => auth.logout(),

    getSiteSettings: () => db.getSiteSettings(),
    getPublicTreeState: () => db.getPublicTreeState(),
    getMyWishes: () => db.getMyWishes(),
    getWishForDecoration: (id) => db.getWishForDecoration(id),
    createWish: (payload) => db.createWish(payload),
    updateOwnWish: (id, payload) => db.updateOwnWish(id, payload),
    deleteOwnWish: (id) => db.deleteOwnWish(id),

    adminLogin: (pw) => admin.login(pw),
    isAdminAuthenticated: () => admin.isAuthenticated(),
    adminLogout: () => admin.logout(),
    adminGetOverview: () => admin.getOverview(),
    adminCreateRecipient: (payload) => admin.createRecipient(payload),
    adminRevokeRecipient: (id) => admin.revokeRecipient(id),
    adminRevokeSession: (id) => admin.revokeSession(id),
    adminDeleteWish: (id) => admin.deleteWish(id),
    adminToggleOrnament: (id, enabled) => admin.toggleOrnament(id, enabled),
    adminSaveSettings: (payload) => admin.saveSettings(payload)
  };
}
