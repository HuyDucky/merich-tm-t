/* ============================================================================
   js/admin.js
   Client API dành riêng cho Cổng Quản trị Chủ cây (Edge Function /admin-actions)
   Hỗ trợ tải ảnh thật lên Supabase Storage bucket "heart-photos".
   ============================================================================ */

import { SUPABASE_CONFIG, getFunctionsUrl } from './config.js';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Không đọc được file ảnh.'));
    reader.readAsDataURL(file);
  });
}

export class AdminService {
  constructor() {
    this.adminToken = null; // RAM ONLY — cleared on tab close or logout
    this.expiresAt = 0;
  }

  isAuthenticated() {
    return Boolean(this.adminToken && Date.now() < this.expiresAt);
  }

  async callAdmin(payload, requireAuth = true) {
    if (requireAuth && !this.isAuthenticated()) {
      throw new Error('Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.');
    }
    const res = await fetch(getFunctionsUrl('admin-actions'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_CONFIG.anonKey,
        ...(this.adminToken ? { Authorization: `Bearer ${this.adminToken}` } : {})
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) {
        this.adminToken = null;
        this.expiresAt = 0;
      }
      throw new Error(data.error || 'Thao tác quản trị thất bại.');
    }
    return data;
  }

  async login(password) {
    const data = await this.callAdmin({ action: 'login', password }, false);
    this.adminToken = data.admin_token;
    this.expiresAt = Date.now() + (data.expires_in || 7200) * 1000;
    return true;
  }

  async logout() {
    this.adminToken = null;
    this.expiresAt = 0;
  }

  async getOverview() {
    return await this.callAdmin({ action: 'overview' });
  }

  async createRecipient({ display_label, custom_code }) {
    return await this.callAdmin({ action: 'create_recipient', display_label, custom_code });
  }

  async revokeRecipient(recipient_id) {
    await this.callAdmin({ action: 'revoke_recipient', recipient_id });
    return true;
  }

  async revokeSession(session_id) {
    await this.callAdmin({ action: 'revoke_session', session_id });
    return true;
  }

  async deleteWish(wish_id) {
    await this.callAdmin({ action: 'delete_wish', wish_id });
    return true;
  }

  async toggleOrnament(ornament_id, is_enabled) {
    await this.callAdmin({ action: 'toggle_ornament', ornament_id, is_enabled });
    return true;
  }

  async saveSettings(nextSettings) {
    const payload = {
      action: 'save_settings',
      tree_title: nextSettings.tree_title,
      letter_title: nextSettings.letter_title,
      letter_body: nextSettings.letter_body
    };

    // Upload any newly selected local image Files to Supabase Storage first
    if (Array.isArray(nextSettings.heart_photos)) {
      const uploadedPhotos = [];
      for (const item of nextSettings.heart_photos) {
        if (item.file instanceof File) {
          const base64 = await fileToBase64(item.file);
          const up = await this.callAdmin({
            action: 'upload_heart_photo',
            mime_type: item.file.type || 'image/jpeg',
            base64
          });
          uploadedPhotos.push({ src: up.url, caption: item.caption || '' });
        } else if (typeof item.src === 'string' && /^https?:\/\//i.test(item.src)) {
          uploadedPhotos.push({ src: item.src, caption: item.caption || '' });
        }
      }
      payload.heart_photos = uploadedPhotos;
    }

    const data = await this.callAdmin(payload);
    return data.settings;
  }
}
