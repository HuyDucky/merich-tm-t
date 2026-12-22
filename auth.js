/* ============================================================================
   js/auth.js
   Quản lý xác thực mã cá nhân, Ghi nhớ thiết bị (Remember Device),
   Xoay vòng Refresh Token (Rotation) và Access JWT ngắn hạn chỉ giữ trên RAM.
   ============================================================================ */

import { SUPABASE_CONFIG, getFunctionsUrl } from './config.js';

const RT_KEY = 'cw_device_rt_v1';

export class AuthManager {
  constructor(onSessionRevoked = () => {}) {
    this.accessToken = null;        // RAM ONLY — never saved to localStorage
    this.accessExpiresAt = 0;
    this.session = null;
    this.refreshTimer = null;
    this.refreshPromise = null;
    this.onSessionRevoked = onSessionRevoked;
  }

  getStoredRefreshToken() {
    if (SUPABASE_CONFIG.cookieMode) return null;
    try {
      return localStorage.getItem(RT_KEY) || sessionStorage.getItem(RT_KEY) || null;
    } catch {
      return null;
    }
  }

  saveRefreshToken(token, rememberDevice) {
    if (SUPABASE_CONFIG.cookieMode || !token) return;
    try {
      localStorage.removeItem(RT_KEY);
      sessionStorage.removeItem(RT_KEY);
      if (rememberDevice) {
        localStorage.setItem(RT_KEY, token);
      } else {
        sessionStorage.setItem(RT_KEY, token);
      }
    } catch {
      // Private browsing fallback
    }
  }

  clearRefreshToken() {
    try {
      localStorage.removeItem(RT_KEY);
      sessionStorage.removeItem(RT_KEY);
    } catch {
      // ignore
    }
  }

  scheduleAutoRefresh(expiresInSec) {
    clearTimeout(this.refreshTimer);
    // Refresh 90 seconds before JWT expires
    const delayMs = Math.max(30_000, (expiresInSec - 90) * 1000);
    this.refreshTimer = setTimeout(() => {
      this.refreshSession().catch(() => {
        this.handleRevoked();
      });
    }, delayMs);
  }

  handleRevoked() {
    clearTimeout(this.refreshTimer);
    this.accessToken = null;
    this.accessExpiresAt = 0;
    this.session = null;
    this.clearRefreshToken();
    this.onSessionRevoked();
  }

  async loginWithCode(code, rememberDevice = true) {
    const res = await fetch(getFunctionsUrl('auth-login'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_CONFIG.anonKey
      },
      credentials: SUPABASE_CONFIG.cookieMode ? 'include' : 'omit',
      body: JSON.stringify({ code, remember_device: Boolean(rememberDevice) })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Mã truy cập không đúng hoặc đã bị thu hồi.');
    }

    this.accessToken = data.access_token;
    this.accessExpiresAt = Date.now() + (data.expires_in || 900) * 1000;
    this.session = data.session;
    if (data.refresh_token) {
      this.saveRefreshToken(data.refresh_token, data.session.remember_device);
    }
    this.scheduleAutoRefresh(data.expires_in || 900);
    return this.session;
  }

  async refreshSession() {
    if (this.refreshPromise) return this.refreshPromise;

    const storedRt = this.getStoredRefreshToken();
    if (!SUPABASE_CONFIG.cookieMode && !storedRt) {
      return null;
    }

    this.refreshPromise = (async () => {
      try {
        const res = await fetch(getFunctionsUrl('auth-refresh'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_CONFIG.anonKey
          },
          credentials: SUPABASE_CONFIG.cookieMode ? 'include' : 'omit',
          body: JSON.stringify(SUPABASE_CONFIG.cookieMode ? {} : { refresh_token: storedRt })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          this.clearRefreshToken();
          this.accessToken = null;
          this.session = null;
          return null;
        }

        this.accessToken = data.access_token;
        this.accessExpiresAt = Date.now() + (data.expires_in || 900) * 1000;
        this.session = data.session;
        if (data.refresh_token) {
          this.saveRefreshToken(data.refresh_token, data.session.remember_device);
        }
        this.scheduleAutoRefresh(data.expires_in || 900);
        return this.session;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  async getValidAccessToken() {
    if (this.accessToken && Date.now() < this.accessExpiresAt - 30_000) {
      return this.accessToken;
    }
    const refreshed = await this.refreshSession();
    if (!refreshed || !this.accessToken) {
      this.handleRevoked();
      throw new Error('Phiên đăng nhập đã hết hạn hoặc bị thu hồi. Vui lòng nhập lại mã.');
    }
    return this.accessToken;
  }

  async logout() {
    const rt = this.getStoredRefreshToken();
    const token = this.accessToken;
    clearTimeout(this.refreshTimer);
    this.accessToken = null;
    this.accessExpiresAt = 0;
    this.session = null;
    this.clearRefreshToken();

    try {
      await fetch(getFunctionsUrl('auth-logout'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_CONFIG.anonKey,
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        credentials: SUPABASE_CONFIG.cookieMode ? 'include' : 'omit',
        body: JSON.stringify(rt ? { refresh_token: rt } : {})
      });
    } catch {
      // Local session already cleared
    }
  }
}
