/* ============================================================================
   js/realtime.js
   Đồng bộ cây thông chung theo thời gian thực qua Supabase Realtime
   (CHỈ lắng nghe public.tree_decorations & public.site_settings — KHÔNG lộ lời chúc)
   Hỗ trợ tự động kết nối lại & đồng bộ bù khi mất mạng.
   ============================================================================ */

export class RealtimeManager {
  constructor(supabaseClient) {
    this.sb = supabaseClient;
    this.channel = null;
    this.listeners = new Set();
    this.status = 'disconnected';
    this.bindNetworkListeners();
  }

  subscribe(handler) {
    this.listeners.add(handler);
    if (!this.channel) this.connect();
    return () => {
      this.listeners.delete(handler);
    };
  }

  emit(event, payload) {
    this.listeners.forEach((fn) => {
      try { fn(event, payload); } catch (e) { console.error('[Realtime] handler error:', e); }
    });
  }

  connect() {
    if (this.channel) {
      this.sb.removeChannel(this.channel);
      this.channel = null;
    }

    this.channel = this.sb
      .channel('cw-shared-tree')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tree_decorations' },
        (payload) => {
          if (payload.new) this.emit('decoration:insert', payload.new);
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'tree_decorations' },
        (payload) => {
          if (payload.old && payload.old.id) this.emit('decoration:delete', { id: payload.old.id });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'site_settings' },
        (payload) => {
          if (payload.new) this.emit('settings:update', payload.new);
        }
      )
      .subscribe((status) => {
        this.status = status;
        if (status === 'SUBSCRIBED') {
          this.emit('network:status', { state: 'live' });
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          this.emit('network:status', { state: 'reconnecting' });
        }
      });
  }

  bindNetworkListeners() {
    window.addEventListener('offline', () => {
      this.emit('network:status', { state: 'offline' });
    });
    window.addEventListener('online', () => {
      this.emit('network:status', { state: 'reconnecting' });
      this.connect();
      this.emit('network:resync', {});
    });
  }
}
