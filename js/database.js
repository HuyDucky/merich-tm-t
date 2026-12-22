/* ============================================================================
   js/database.js
   - Đọc dữ liệu công khai (tree_decorations, site_settings, ornament_overrides)
     qua Supabase Client (Anon Key — RLS chỉ cho phép SELECT công khai).
   - Mọi thao tác riêng tư trên bảng wishes (GET/POST/PATCH/DELETE) đi qua
     Edge Function /wishes kèm Access JWT ngắn hạn để kiểm tra phiên tức thì.
   ============================================================================ */

import { SUPABASE_CONFIG, getFunctionsUrl } from './config.js';

export class DatabaseService {
  constructor(supabaseClient, authManager) {
    this.sb = supabaseClient;
    this.auth = authManager;
  }

  async authedFetch(fnName, options = {}, retried = false) {
    const token = await this.auth.getValidAccessToken();
    const res = await fetch(getFunctionsUrl(fnName), {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_CONFIG.anonKey,
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    });

    if (res.status === 401 && !retried) {
      // Attempt one silent refresh; if revoked on server, AuthManager logs out immediately
      const refreshed = await this.auth.refreshSession();
      if (refreshed) {
        return this.authedFetch(fnName, options, true);
      }
      this.auth.handleRevoked();
      throw new Error('Phiên đăng nhập đã bị thu hồi. Vui lòng nhập lại mã.');
    }

    return res;
  }

  async getSiteSettings() {
    const { data, error } = await this.sb
      .from('site_settings')
      .select('tree_title, letter_title, letter_body, heart_photos, effects_config')
      .eq('id', 1)
      .maybeSingle();

    if (error) throw new Error('Không thể tải cài đặt website.');
    return data || {};
  }

  async getPublicTreeState() {
    const [decRes, ovRes] = await Promise.all([
      this.sb
        .from('tree_decorations')
        .select('id, ornament_id, ornament_tier, slot_index, pos_x, pos_y, pos_z, rot_y, owner_tag, created_at')
        .order('created_at', { ascending: true }),
      this.sb
        .from('ornament_overrides')
        .select('ornament_id, is_enabled')
    ]);

    if (decRes.error) throw new Error('Không thể tải dữ liệu cây thông chung.');

    const decorations = decRes.data || [];
    const disabled_ornaments = (ovRes.data || [])
      .filter((o) => o.is_enabled === false)
      .map((o) => o.ornament_id);

    return {
      decorations,
      disabled_ornaments,
      stats: {
        participants: new Set(decorations.map((d) => d.owner_tag)).size,
        wishes: decorations.length
      }
    };
  }

  async getMyWishes() {
    const res = await this.authedFetch('wishes', { method: 'GET' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Không thể tải lời chúc của bạn.');
    return data.wishes || [];
  }

  async getWishForDecoration(decorationId) {
    const res = await this.authedFetch(`wishes?decoration_id=${encodeURIComponent(decorationId)}`, {
      method: 'GET'
    });
    if (res.status === 403) return null; // Another user's secret wish
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return null;
    return data.wish || null;
  }

  async createWish({ ornament_id, ornament_tier, sender_name, is_anonymous, message }) {
    const res = await this.authedFetch('wishes', {
      method: 'POST',
      body: JSON.stringify({ ornament_id, ornament_tier, sender_name, is_anonymous, message })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Không thể gửi lời chúc lên cây.');
    return data; // { decoration, wish }
  }

  async updateOwnWish(wishId, { sender_name, message }) {
    const res = await this.authedFetch('wishes', {
      method: 'PATCH',
      body: JSON.stringify({ wish_id: wishId, sender_name, message })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Không thể cập nhật lời chúc.');
    return data.wish;
  }

  async deleteOwnWish(wishId) {
    const res = await this.authedFetch('wishes', {
      method: 'DELETE',
      body: JSON.stringify({ wish_id: wishId })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Không thể xóa lời chúc.');
    return true;
  }
}
