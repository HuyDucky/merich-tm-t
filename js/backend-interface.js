/* ============================================================================
   js/backend-interface.js
   STAGE 3 FRONTEND PREVIEW ADAPTER (Contract for Stage 4–5 Supabase Integration)
   NOTE: This module only provides an in-memory UI preview sandbox so you can
   inspect and test the Frontend UI, 3D Tree, Ornament Gallery, Letter, Heart
   Collage, and Admin Portal layout right now.
   Real PostgreSQL, Row Level Security (RLS), HMAC access-code auth, persistent
   device sessions, and Supabase Realtime are implemented in Stage 4 & Stage 5.
   ============================================================================ */

import { computeSlotPosition } from './tree3d.js';

export function createPreviewAdapter() {
  const sampleRecipients = [
    { id: 'rec_a', display_label: 'Lan Anh', code: 'NOEL-A827', code_hint: 'NOEL-***7', is_active: true, created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'rec_b', display_label: 'Minh Khang', code: 'NOEL-B936', code_hint: 'NOEL-***6', is_active: true, created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 'rec_c', display_label: 'Thu Hà', code: 'NOEL-C125', code_hint: 'NOEL-***5', is_active: true, created_at: new Date(Date.now() - 3600000 * 6).toISOString() }
  ];

  const sampleDecorations = [
    { id: 'dec_1', ornament_id: 'snow_crystal', ornament_tier: 'sparkle', slot_index: 0, ...computeSlotPosition(0), owner_tag: 'rec_a', created_at: new Date(Date.now() - 7200000).toISOString() },
    { id: 'dec_2', ornament_id: 'bell_gold', ornament_tier: 'sparkle', slot_index: 1, ...computeSlotPosition(1), owner_tag: 'rec_b', created_at: new Date(Date.now() - 5400000).toISOString() },
    { id: 'dec_3', ornament_id: 'char_reindeer', ornament_tier: 'wonder', slot_index: 2, ...computeSlotPosition(2), owner_tag: 'rec_c', created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: 'dec_4', ornament_id: 'heart_ruby', ornament_tier: 'wonder', slot_index: 3, ...computeSlotPosition(3), owner_tag: 'rec_a', created_at: new Date(Date.now() - 1800000).toISOString() },
    { id: 'dec_5', ornament_id: 'light_sky_lantern', ornament_tier: 'starlight', slot_index: 4, ...computeSlotPosition(4), owner_tag: 'rec_b', created_at: new Date(Date.now() - 900000).toISOString() }
  ];

  // Separated private wishes store (simulating backend privacy boundary in UI Preview)
  const sampleWishes = [
    { id: 'wish_1', decoration_id: 'dec_1', recipient_id: 'rec_a', sender_name: 'Lan Anh', is_anonymous: false, message: 'Chúc mọi người một mùa Giáng Sinh thật bình an, ấm áp và tràn ngập tiếng cười bên những người thương yêu!', created_at: sampleDecorations[0].created_at },
    { id: 'wish_2', decoration_id: 'dec_2', recipient_id: 'rec_b', sender_name: 'Minh Khang', is_anonymous: false, message: 'Lời chúc bí mật từ B — chỉ B và Chủ cây đọc được.', created_at: sampleDecorations[1].created_at },
    { id: 'wish_3', decoration_id: 'dec_3', recipient_id: 'rec_c', sender_name: 'Ẩn danh', is_anonymous: true, message: 'Lời chúc bí mật từ C — chỉ C và Chủ cây đọc được.', created_at: sampleDecorations[2].created_at },
    { id: 'wish_4', decoration_id: 'dec_4', recipient_id: 'rec_a', sender_name: 'Lan Anh', is_anonymous: false, message: 'Mong năm mới 2027 sẽ mang đến thật nhiều điều diệu kỳ cho tất cả chúng ta ✨', created_at: sampleDecorations[3].created_at },
    { id: 'wish_5', decoration_id: 'dec_5', recipient_id: 'rec_b', sender_name: 'Minh Khang', is_anonymous: false, message: 'Thả đèn trời gửi gắm ước mơ mùa đông!', created_at: sampleDecorations[4].created_at }
  ];

  const sampleSessions = [
    { id: 'sess_1', recipient_id: 'rec_a', recipient_label: 'Lan Anh', device_type: 'Mobile', os_name: 'iOS', browser_name: 'Safari', remember_device: true, last_seen_at: new Date().toISOString(), revoked_at: null },
    { id: 'sess_2', recipient_id: 'rec_b', recipient_label: 'Minh Khang', device_type: 'Desktop', os_name: 'Windows', browser_name: 'Chrome', remember_device: true, last_seen_at: new Date(Date.now() - 1200000).toISOString(), revoked_at: null }
  ];

  let siteSettings = {
    tree_title: 'Christmas Wonderland',
    letter_title: 'Giáng Sinh An Lành ✨',
    letter_body: 'Noel này chẳng ước gì cao sang, chỉ mong những mùa đông sau này, khi gió lạnh ùa về, tất cả chúng ta vẫn luôn bình an, rạng rỡ và ấm áp bên nhau. Cảm ơn bạn đã ghé thăm và treo lên cây thông nhỏ này một điều ước thật đẹp. Chúc một đêm Giáng Sinh thật ngọt ngào! ❤️',
    heart_photos: []
  };

  const disabledOrnaments = new Set();
  let currentSession = null;
  let isAdminAuthed = false;
  let nextSlot = sampleDecorations.length;
  const listeners = new Set();

  function emit(event, payload) {
    listeners.forEach((fn) => fn(event, payload));
  }

  return {
    isLiveBackend: false,

    subscribeRealtime(handler) {
      listeners.add(handler);
      return () => listeners.delete(handler);
    },

    async restoreSession() {
      // Stage 3 preview does not persist credentials; Stage 4–5 implements real token rotation
      return currentSession;
    },

    async loginWithCode(rawCode, rememberDevice) {
      const code = String(rawCode || '').trim().toUpperCase();
      const rec = sampleRecipients.find((r) => r.code === code && r.is_active);
      if (!rec) {
        throw new Error('Mã truy cập không đúng hoặc đã bị thu hồi. (Preview dùng thử: NOEL-A827, NOEL-B936, NOEL-C125)');
      }
      currentSession = {
        recipient_id: rec.id,
        display_label: rec.display_label,
        code_hint: rec.code_hint,
        owner_tag: rec.id,
        remember_device: !!rememberDevice
      };
      return currentSession;
    },

    async logout() {
      currentSession = null;
    },

    async getSiteSettings() {
      return { ...siteSettings };
    },

    async getPublicTreeState() {
      const uniqueParticipants = new Set(sampleDecorations.map((d) => d.owner_tag)).size;
      return {
        decorations: sampleDecorations.map((d) => ({
          id: d.id,
          ornament_id: d.ornament_id,
          ornament_tier: d.ornament_tier,
          slot_index: d.slot_index,
          pos_x: d.pos_x,
          pos_y: d.pos_y,
          pos_z: d.pos_z,
          rot_y: d.rot_y,
          owner_tag: d.owner_tag,
          created_at: d.created_at
        })),
        disabled_ornaments: Array.from(disabledOrnaments),
        stats: {
          participants: uniqueParticipants,
          wishes: sampleDecorations.length
        }
      };
    },

    async getMyWishes() {
      if (!currentSession) return [];
      return sampleWishes
        .filter((w) => w.recipient_id === currentSession.recipient_id)
        .map((w) => {
          const dec = sampleDecorations.find((d) => d.id === w.decoration_id);
          return { ...w, ornament_id: dec ? dec.ornament_id : 'snow_crystal' };
        })
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    async getWishForDecoration(decorationId) {
      if (!currentSession) return null;
      const w = sampleWishes.find((x) => x.decoration_id === decorationId);
      // Enforce strict owner-only boundary even in UI preview
      if (!w || w.recipient_id !== currentSession.recipient_id) return null;
      return { ...w };
    },

    async createWish({ ornament_id, ornament_tier, sender_name, is_anonymous, message }) {
      if (!currentSession) throw new Error('Chưa đăng nhập.');
      const slot_index = nextSlot++;
      const coords = computeSlotPosition(slot_index);
      const now = new Date().toISOString();
      const dec = {
        id: 'dec_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        ornament_id,
        ornament_tier,
        slot_index,
        ...coords,
        owner_tag: currentSession.owner_tag,
        created_at: now
      };
      const wish = {
        id: 'wish_' + Date.now(),
        decoration_id: dec.id,
        recipient_id: currentSession.recipient_id,
        sender_name: is_anonymous ? 'Ẩn danh' : (sender_name || currentSession.display_label),
        is_anonymous: !!is_anonymous,
        message,
        created_at: now
      };
      sampleDecorations.push(dec);
      sampleWishes.push(wish);
      emit('decoration:insert', dec);
      return { decoration: dec, wish };
    },

    async updateOwnWish(wishId, { sender_name, message }) {
      if (!currentSession) throw new Error('Chưa đăng nhập.');
      const w = sampleWishes.find((x) => x.id === wishId && x.recipient_id === currentSession.recipient_id);
      if (!w) throw new Error('Không có quyền chỉnh sửa lời chúc này.');
      w.sender_name = sender_name || w.sender_name;
      w.message = message;
      return { ...w };
    },

    async deleteOwnWish(wishId) {
      if (!currentSession) throw new Error('Chưa đăng nhập.');
      const idx = sampleWishes.findIndex((x) => x.id === wishId && x.recipient_id === currentSession.recipient_id);
      if (idx === -1) throw new Error('Không có quyền xóa lời chúc này.');
      const [removed] = sampleWishes.splice(idx, 1);
      const dIdx = sampleDecorations.findIndex((d) => d.id === removed.decoration_id);
      if (dIdx !== -1) sampleDecorations.splice(dIdx, 1);
      emit('decoration:delete', { id: removed.decoration_id });
      return true;
    },

    /* --- Admin Preview API --- */
    async adminLogin(password) {
      if (password !== 'ADMIN2026') {
        throw new Error('Mật khẩu quản trị không đúng (Preview dùng thử: ADMIN2026).');
      }
      isAdminAuthed = true;
      return true;
    },
    isAdminAuthenticated() { return isAdminAuthed; },
    async adminLogout() { isAdminAuthed = false; },

    async adminGetOverview() {
      if (!isAdminAuthed) throw new Error('Unauthorized');
      return {
        recipients: sampleRecipients.map((r) => ({
          ...r,
          wish_count: sampleWishes.filter((w) => w.recipient_id === r.id).length
        })),
        wishes: sampleWishes.map((w) => {
          const dec = sampleDecorations.find((d) => d.id === w.decoration_id);
          const rec = sampleRecipients.find((r) => r.id === w.recipient_id);
          return {
            ...w,
            ornament_id: dec ? dec.ornament_id : 'snow_crystal',
            recipient_label: rec ? rec.display_label : '—',
            recipient_code_hint: rec ? rec.code_hint : '—'
          };
        }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
        sessions: [...sampleSessions],
        disabled_ornaments: Array.from(disabledOrnaments),
        settings: { ...siteSettings }
      };
    },

    async adminCreateRecipient({ display_label, custom_code }) {
      if (!isAdminAuthed) throw new Error('Unauthorized');
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      const plainCode = (custom_code && custom_code.trim().toUpperCase()) || `NOEL-${rand}`;
      const rec = {
        id: 'rec_' + Date.now(),
        display_label: display_label.trim(),
        code: plainCode,
        code_hint: plainCode.slice(0, 5) + '***' + plainCode.slice(-1),
        is_active: true,
        created_at: new Date().toISOString()
      };
      sampleRecipients.unshift(rec);
      return { recipient: rec, plain_code: plainCode };
    },

    async adminRevokeRecipient(recipientId) {
      if (!isAdminAuthed) throw new Error('Unauthorized');
      const r = sampleRecipients.find((x) => x.id === recipientId);
      if (r) r.is_active = false;
      sampleSessions.forEach((s) => { if (s.recipient_id === recipientId) s.revoked_at = new Date().toISOString(); });
      return true;
    },

    async adminRevokeSession(sessionId) {
      if (!isAdminAuthed) throw new Error('Unauthorized');
      const s = sampleSessions.find((x) => x.id === sessionId);
      if (s) s.revoked_at = new Date().toISOString();
      return true;
    },

    async adminDeleteWish(wishId) {
      if (!isAdminAuthed) throw new Error('Unauthorized');
      const idx = sampleWishes.findIndex((w) => w.id === wishId);
      if (idx === -1) return false;
      const [removed] = sampleWishes.splice(idx, 1);
      const dIdx = sampleDecorations.findIndex((d) => d.id === removed.decoration_id);
      if (dIdx !== -1) sampleDecorations.splice(dIdx, 1);
      emit('decoration:delete', { id: removed.decoration_id });
      return true;
    },

    async adminToggleOrnament(ornamentId, enabled) {
      if (!isAdminAuthed) throw new Error('Unauthorized');
      if (enabled) disabledOrnaments.delete(ornamentId);
      else disabledOrnaments.add(ornamentId);
      return true;
    },

    async adminSaveSettings(nextSettings) {
      if (!isAdminAuthed) throw new Error('Unauthorized');
      siteSettings = { ...siteSettings, ...nextSettings };
      return { ...siteSettings };
    }
  };
}
