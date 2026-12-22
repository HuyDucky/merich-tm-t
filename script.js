/* ============================================================================
   script.js
   CHRISTMAS WONDERLAND – A TREE FULL OF WISHES
   Frontend Application Controller (Stage 3)
   ============================================================================ */

import { ORNAMENTS, ORNAMENT_CATEGORIES, TIER_LABELS, getOrnamentById, renderOrnamentSVG } from './js/ornaments.js';
import { AtmosphereEngine, soundEngine } from './js/animations.js';
import { ChristmasTreeController } from './js/tree3d.js';
import { createPreviewAdapter } from './js/backend-interface.js';
import { isSupabaseConfigured } from './js/config.js';
import { createSupabaseBackend } from './js/supabase-backend.js';

const $ = (id) => document.getElementById(id);

/* ============================================================================
   1. DEFAULT ROMANTIC CHRISTMAS ILLUSTRATIONS (12 CANVAS ARTWORKS — NO BROKEN IMAGES)
   ============================================================================ */
function generateDefaultHeartPhotos() {
  const specs = [
    { bg: ['#0b2e23', '#14532d', '#f59e0b'], title: 'Đêm Noel Lung Linh', sub: 'Giáng sinh ấm áp bên nhau', accent: '#fde047', orn: 'spc_winter_universe' },
    { bg: ['#0f172a', '#1e3a8a', '#38bdf8'], title: 'Người Tuyết Nhỏ', sub: 'Gửi chút gió đông ngọt ngào', accent: '#bae6fd', orn: 'char_snowman' },
    { bg: ['#4c0519', '#9f1239', '#fb7185'], title: 'Món Quà Bất Ngờ', sub: 'Trọn vẹn niềm vui mùa lễ hội', accent: '#fecdd3', orn: 'gift_red_gold' },
    { bg: ['#064e3b', '#047857', '#34d399'], title: 'Ngôi Sao Ước Nguyện', sub: 'Ước mọi mùa đông đều bình an', accent: '#fef08a', orn: 'sym_star' },
    { bg: ['#3b0764', '#6b21a8', '#c084fc'], title: 'Bông Tuyết Đầu Mùa', sub: 'Trong trẻo và dịu dàng', accent: '#e9d5ff', orn: 'snow_crystal' },
    { bg: ['#451a03', '#92400e', '#f59e0b'], title: 'Ánh Lửa Lò Sưởi', sub: 'Ấm áp giữa trời đông lạnh giá', accent: '#fde68a', orn: 'light_crystal_lantern' },
    { bg: ['#172554', '#1d4ed8', '#60a5fa'], title: 'Tuần Lộc Ánh Sao', sub: 'Chở đầy lời chúc bay xa', accent: '#dbeafe', orn: 'char_reindeer' },
    { bg: ['#500724', '#be185d', '#f472b6'], title: 'Trái Tim Hồng Ngọc', sub: 'Yêu thương gửi vào cây thông', accent: '#fbcfe8', orn: 'heart_ruby' },
    { bg: ['#022c22', '#065f46', '#10b981'], title: 'Chuông Ngân Vang', sub: 'Jingle Bells an lành', accent: '#a7f3d0', orn: 'bell_twin' },
    { bg: ['#1e293b', '#334155', '#64748b'], title: 'Cực Quang Bắc Cực', sub: 'Bầu trời phép thuật đêm đông', accent: '#fef9c3', orn: 'frost_aurora' },
    { bg: ['#431407', '#9a3412', '#fb923c'], title: 'Đèn Lồng Trời', sub: 'Thắp sáng mọi điều ước', accent: '#ffedd5', orn: 'light_sky_lantern' },
    { bg: ['#31102f', '#831843', '#f43f5e'], title: 'Mãi Bên Nhau', sub: 'Merry Christmas Wonderland!', accent: '#fda4af', orn: 'spc_golden_sleigh' }
  ];

  return specs.map((item, idx) => {
    const c = document.createElement('canvas');
    c.width = 480; c.height = 480;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 480, 480);
    grad.addColorStop(0, item.bg[0]);
    grad.addColorStop(0.55, item.bg[1]);
    grad.addColorStop(1, item.bg[2]);
    g.fillStyle = grad;
    g.fillRect(0, 0, 480, 480);

    for (let i = 0; i < 16; i++) {
      const rx = ((idx * 73 + i * 97) % 440) + 20;
      const ry = ((idx * 51 + i * 67) % 400) + 20;
      g.beginPath();
      g.arc(rx, ry, 7 + (i % 5) * 8, 0, Math.PI * 2);
      g.fillStyle = `rgba(255,255,255,${0.05 + (i % 4) * 0.035})`;
      g.fill();
    }

    // Center golden crest frame
    const halo = g.createRadialGradient(240, 200, 12, 240, 200, 128);
    halo.addColorStop(0, 'rgba(255,255,255,0.34)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(240, 200, 128, 0, Math.PI * 2); g.fill();

    g.strokeStyle = 'rgba(243,229,171,0.45)';
    g.lineWidth = 2;
    g.strokeRect(22, 22, 436, 436);

    g.fillStyle = item.accent;
    g.font = '700 32px "Playfair Display", serif';
    g.textAlign = 'center';
    g.fillText(item.title, 240, 348);

    g.fillStyle = 'rgba(255,255,255,0.88)';
    g.font = '500 20px "Be Vietnam Pro", sans-serif';
    g.fillText(item.sub, 240, 392);

    // Subtle sparkle star emblem
    g.fillStyle = '#fde047';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 48 : 20;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = 240 + Math.cos(a) * r, py = 196 + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();

    return { src: c.toDataURL('image/png'), caption: `${item.title} — ${item.sub}` };
  });
}

/* ============================================================================
   2. APPLICATION STATE & ENGINES
   ============================================================================ */
const backend = window.CW_BACKEND || (isSupabaseConfigured() ? createSupabaseBackend() : createPreviewAdapter());

const appState = {
  session: null,
  activeView: 'tree', // 'tree' | 'letter' | 'heart'
  decorations: [],
  myWishes: [],
  disabledOrnaments: new Set(),
  settings: {
    tree_title: 'Christmas Wonderland',
    letter_title: 'Giáng Sinh An Lành ✨',
    letter_body: '',
    heart_photos: generateDefaultHeartPhotos()
  },
  composer: {
    step: 1,
    selectedOrnamentId: 'snow_crystal',
    categoryFilter: 'all',
    tierFilter: 'all',
    searchQuery: ''
  },
  activeReaderWish: null,
  lightboxIndex: 0,
  typingTimer: null,
  isTypingDone: false
};

const INSPIRATION_WISHES = [
  'Chúc mùa Giáng Sinh năm nay mang đến thật nhiều bình an, nụ cười và những điều bất ngờ dịu dàng nhất đến với bạn và gia đình! ✨',
  'Giữa trời đông lạnh giá, mong ngọn lửa ấm áp và ánh sao trên cây thông này sẽ sưởi ấm mọi ước mơ trong tim bạn. Merry Christmas! 🎄',
  'Cảm ơn vì những kỷ niệm thật đẹp trong năm qua. Chúc năm mới sắp tới luôn thuận lợi, mạnh khỏe và ngập tràn yêu thương! ❤️',
  'Gửi một bông tuyết nhỏ cùng ngàn lời chúc tốt lành — mong mọi điều ước treo lên cây thông đêm nay đều sớm thành hiện thực! 🌟'
];

const atmosphere = new AtmosphereEngine($('bgCanvas'), $('fxCanvas'));
const tree3d = new ChristmasTreeController($('tree3dContainer'), $('fallback2dCanvas'), {
  isMinePredicate: (dec) => Boolean(appState.session && dec.owner_tag === appState.session.owner_tag),
  onSelectDecoration: (dec, screenPt) => handleOrnamentTap(dec, screenPt)
});

/* ============================================================================
   3. HELPERS & TOAST
   ============================================================================ */
function showToast(message, duration = 3400) {
  const box = $('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(-8px)';
    el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    setTimeout(() => el.remove(), 320);
  }, duration);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateTime(iso) {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
    }).format(new Date(iso));
  } catch (_) {
    return iso || '';
  }
}

/* ============================================================================
   4. BOOTSTRAP & MAIN RENDER LOOP
   ============================================================================ */
async function bootstrap() {
  await tree3d.init();
  tree3d.setPerformance(atmosphere.perf);
  updatePerfButtons(atmosphere.perf);

  // Update backend mode indicator transparently
  if (backend.isLiveBackend) {
    $('hudModeBadge').classList.add('live');
    $('hudModeText').textContent = 'Supabase Realtime Live';
  } else {
    $('hudModeText').textContent = 'UI Preview (Mã thử: NOEL-A827)';
  }

  // Subscribe to realtime decoration sync
  backend.subscribeRealtime((event, payload) => {
    if (event === 'decoration:insert') {
      const alreadyExists = appState.decorations.some((d) => d.id === payload.id);
      if (!alreadyExists) {
        appState.decorations.push(payload);
        tree3d.addDecoration(payload, true);
        updateTreeStatsUI();
        const orn = getOrnamentById(payload.ornament_id);
        if (orn.effectType) atmosphere.triggerStarlightEffect(orn.effectType);
        const isMine = appState.session && payload.owner_tag === appState.session.owner_tag;
        if (!isMine) {
          soundEngine.playSecretSparkle();
          showToast(`✨ Ai đó vừa treo "${orn.name}" lên cây thông chung!`);
        }
      }
    } else if (event === 'decoration:delete') {
      appState.decorations = appState.decorations.filter((d) => d.id !== payload.id);
      tree3d.removeDecoration(payload.id);
      updateTreeStatsUI();
    } else if (event === 'settings:update') {
      appState.settings = {
        ...appState.settings,
        ...payload,
        heart_photos: (payload.heart_photos && payload.heart_photos.length)
          ? payload.heart_photos
          : appState.settings.heart_photos
      };
      $('hudTreeTitle').textContent = appState.settings.tree_title || 'Christmas Wonderland';
    } else if (event === 'session:revoked') {
      appState.session = null;
      appState.myWishes = [];
      tree3d.setDecorations(appState.decorations);
      showAccessGate();
      showToast('🔒 Phiên thiết bị này đã hết hạn hoặc bị Chủ cây thu hồi.', 5000);
    } else if (event === 'network:status') {
      const badge = $('hudModeBadge');
      const txt = $('hudModeText');
      if (payload.state === 'live') {
        badge.classList.add('live');
        txt.textContent = 'Supabase Realtime Live';
      } else if (payload.state === 'offline') {
        badge.classList.remove('live');
        txt.textContent = 'Mất kết nối mạng...';
        showToast('⚠️ Đang mất kết nối Internet. Hệ thống sẽ tự đồng bộ lại khi có mạng.');
      } else if (payload.state === 'reconnecting') {
        badge.classList.remove('live');
        txt.textContent = 'Đang kết nối lại...';
      }
    } else if (event === 'network:resync') {
      refreshPublicData().then(() => {
        showToast('✅ Đã kết nối lại và đồng bộ cây thông mới nhất!');
      }).catch(() => {});
    }
  });

  await refreshPublicData();

  // Attempt auto-login if device was remembered
  const existing = await backend.restoreSession();
  if (existing) {
    await enterAuthenticatedState(existing);
  } else {
    showAccessGate();
  }

  // Start unified 60fps render loop
  const loop = (time) => {
    atmosphere.step(time);
    if (appState.activeView === 'tree' || !$('accessGate').classList.contains('hidden')) {
      tree3d.step(time);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

async function refreshPublicData() {
  const [settings, treeState] = await Promise.all([
    backend.getSiteSettings(),
    backend.getPublicTreeState()
  ]);

  appState.settings = {
    ...appState.settings,
    ...settings,
    heart_photos: (settings.heart_photos && settings.heart_photos.length)
      ? settings.heart_photos
      : appState.settings.heart_photos
  };
  appState.decorations = treeState.decorations || [];
  appState.disabledOrnaments = new Set(treeState.disabled_ornaments || []);

  $('hudTreeTitle').textContent = appState.settings.tree_title || 'Christmas Wonderland';
  tree3d.setDecorations(appState.decorations);
  updateTreeStatsUI();
}

function updateTreeStatsUI() {
  const uniqueOwners = new Set(appState.decorations.map((d) => d.owner_tag)).size;
  $('hudParticipants').textContent = `${uniqueOwners} người tham gia`;
  $('hudWishesCount').textContent = `${appState.decorations.length} lời chúc`;
  $('myWishesBadge').textContent = String(appState.myWishes.length);
}

/* ============================================================================
   5. ACCESS GATE & SESSION FLOW
   ============================================================================ */
function showAccessGate() {
  $('accessGate').classList.remove('hidden');
  $('mainHud').classList.add('hidden');
  $('treeBottomBar').classList.add('hidden');
  $('letterStage').classList.add('hidden');
  $('heartStage').classList.add('hidden');
  $('accessCodeInput').value = '';
  $('gateError').classList.add('hidden');
}

async function enterAuthenticatedState(session) {
  appState.session = session;
  $('accessGate').classList.add('hidden');
  $('mainHud').classList.remove('hidden');

  const label = session.display_label || 'Khách';
  $('accountAvatar').textContent = label.trim().charAt(0).toUpperCase();
  $('accountNameShort').textContent = label.split(' ')[0];
  $('dropdownUserName').textContent = label;
  $('dropdownCodeHint').textContent = session.code_hint ? `Mã: ${session.code_hint}` : 'Phiên bảo mật';
  $('wishSenderInput').value = label;

  appState.myWishes = await backend.getMyWishes();
  tree3d.setDecorations(appState.decorations); // Re-apply own-ornament glow rings
  updateTreeStatsUI();
  switchView('tree');
  showToast(`Chào mừng ${label} đến với Christmas Wonderland! 🎄`);
}

$('accessForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = $('accessCodeInput').value.trim();
  const remember = $('rememberDeviceCheck').checked;
  const errEl = $('gateError');
  errEl.classList.add('hidden');

  if (!code) return;
  $('gateSubmitBtn').disabled = true;

  try {
    const session = await backend.loginWithCode(code, remember);
    atmosphere.spawnStardust(window.innerWidth * 0.5, window.innerHeight * 0.5, 36, true);
    await enterAuthenticatedState(session);
  } catch (err) {
    errEl.textContent = err.message || 'Không thể xác thực mã truy cập.';
    errEl.classList.remove('hidden');
    const card = $('accessGate').querySelector('.gate-card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  } finally {
    $('gateSubmitBtn').disabled = false;
  }
});

/* ============================================================================
   6. VIEW SWITCHER (Tree 3D <-> Typewriter Letter <-> Heart Photo Collage)
   ============================================================================ */
function switchView(view) {
  appState.activeView = view;
  clearInterval(appState.typingTimer);

  document.querySelectorAll('.stage-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === view);
  });

  $('treeBottomBar').classList.toggle('hidden', view !== 'tree');
  $('letterStage').classList.toggle('hidden', view !== 'letter');
  $('heartStage').classList.toggle('hidden', view !== 'heart');

  if (view === 'letter') startOwnerTypewriter();
  if (view === 'heart') renderHeartCollage();
}

document.querySelectorAll('.stage-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

$('resetCameraBtn').addEventListener('click', () => tree3d.resetCamera());

/* --- Music Button (Strictly User-Gesture Activated) --- */
$('musicBtn').addEventListener('click', () => {
  const playing = soundEngine.toggleMusic();
  $('musicEq').classList.toggle('playing', playing);
  $('musicLabel').textContent = playing ? 'Đang phát' : 'Nhạc';
});

/* --- Account Dropdown, Performance Tier, Lock & Logout --- */
$('accountMenuBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  const dd = $('accountDropdown');
  const willOpen = dd.classList.contains('hidden');
  dd.classList.toggle('hidden', !willOpen);
  $('accountMenuBtn').setAttribute('aria-expanded', String(willOpen));
});

document.addEventListener('click', (e) => {
  if (!$('accountDropdown').contains(e.target) && e.target !== $('accountMenuBtn')) {
    $('accountDropdown').classList.add('hidden');
  }
});

function updatePerfButtons(level) {
  document.querySelectorAll('.perf-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.perf === level);
  });
}

document.querySelectorAll('.perf-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lvl = btn.dataset.perf;
    atmosphere.setPerformance(lvl);
    tree3d.setPerformance(lvl);
    updatePerfButtons(lvl);
    showToast(`Đã chuyển đồ họa sang mức: ${btn.textContent}`);
  });
});

$('lockSiteBtn').addEventListener('click', () => {
  $('accountDropdown').classList.add('hidden');
  showAccessGate();
  showToast('🔒 Đã khóa tạm thời màn hình.');
});

$('logoutBtn').addEventListener('click', async () => {
  $('accountDropdown').classList.add('hidden');
  await backend.logout();
  appState.session = null;
  appState.myWishes = [];
  tree3d.setDecorations(appState.decorations);
  showAccessGate();
  showToast('Đã đăng xuất khỏi thiết bị này.');
});

/* ============================================================================
   7. ORNAMENT TAP HANDLER (Strict Owner Privacy Enforcement)
   ============================================================================ */
async function handleOrnamentTap(decoration, screenPt) {
  if (!appState.session) return;
  if (screenPt) atmosphere.spawnStardust(screenPt.x, screenPt.y, 14, true);

  const isMine = decoration.owner_tag === appState.session.owner_tag;
  if (!isMine) {
    soundEngine.playSecretSparkle();
    showToast('✨ Một lời chúc bí mật đang được gửi đến cây thông');
    return;
  }

  // Own ornament: request content from backend (RLS verified on server in Stage 4–5)
  const wish = await backend.getWishForDecoration(decoration.id);
  if (!wish) {
    soundEngine.playSecretSparkle();
    showToast('✨ Một lời chúc bí mật đang được gửi đến cây thông');
    return;
  }

  openOwnWishReader(wish, decoration);
}

function openOwnWishReader(wish, decoration) {
  appState.activeReaderWish = wish;
  const orn = getOrnamentById(decoration.ornament_id || wish.ornament_id);
  const tierInfo = TIER_LABELS[orn.tier] || TIER_LABELS.sparkle;

  $('readerOrnamentSvg').innerHTML = renderOrnamentSVG(orn);
  $('readerTierBadge').className = `tier-badge tier-${orn.tier}`;
  $('readerTierBadge').textContent = tierInfo.name;
  $('readerOrnamentName').textContent = orn.name;
  $('readerTimestamp').textContent = `Gửi lúc ${formatDateTime(wish.created_at)}`;
  $('readerSender').textContent = wish.is_anonymous ? 'Ẩn danh' : wish.sender_name;
  $('readerMessage').textContent = wish.message;

  $('readerViewMode').classList.remove('hidden');
  $('readerEditForm').classList.add('hidden');
  $('wishReaderModal').classList.remove('hidden');
}

$('closeReaderBtn').addEventListener('click', () => $('wishReaderModal').classList.add('hidden'));
$('wishReaderModal').addEventListener('click', (e) => {
  if (e.target === $('wishReaderModal')) $('wishReaderModal').classList.add('hidden');
});

$('editOwnWishBtn').addEventListener('click', () => {
  if (!appState.activeReaderWish) return;
  $('editWishSender').value = appState.activeReaderWish.sender_name;
  $('editWishMessage').value = appState.activeReaderWish.message;
  $('readerViewMode').classList.add('hidden');
  $('readerEditForm').classList.remove('hidden');
});

$('cancelEditWishBtn').addEventListener('click', () => {
  $('readerEditForm').classList.add('hidden');
  $('readerViewMode').classList.remove('hidden');
});

$('readerEditForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!appState.activeReaderWish) return;
  const msg = $('editWishMessage').value.trim();
  const sender = $('editWishSender').value.trim();
  if (!msg) return;
  try {
    const updated = await backend.updateOwnWish(appState.activeReaderWish.id, { sender_name: sender, message: msg });
    appState.activeReaderWish = updated;
    appState.myWishes = await backend.getMyWishes();
    $('readerSender').textContent = updated.sender_name;
    $('readerMessage').textContent = updated.message;
    $('readerEditForm').classList.add('hidden');
    $('readerViewMode').classList.remove('hidden');
    showToast('✨ Đã cập nhật lời chúc của bạn!');
  } catch (err) {
    showToast(err.message || 'Không thể cập nhật lời chúc.');
  }
});

$('deleteOwnWishBtn').addEventListener('click', async () => {
  if (!appState.activeReaderWish) return;
  if (!confirm('Bạn có chắc muốn gỡ vật phẩm và xóa lời chúc này khỏi cây thông?')) return;
  try {
    await backend.deleteOwnWish(appState.activeReaderWish.id);
    appState.myWishes = await backend.getMyWishes();
    updateTreeStatsUI();
    $('wishReaderModal').classList.add('hidden');
    showToast('Đã gỡ vật phẩm khỏi cây thông.');
  } catch (err) {
    showToast(err.message || 'Không thể xóa lời chúc.');
  }
});

/* --- My Wishes Modal --- */
$('openMyWishesBtn').addEventListener('click', async () => {
  $('accountDropdown').classList.add('hidden');
  appState.myWishes = await backend.getMyWishes();
  renderMyWishesList();
  $('myWishesModal').classList.remove('hidden');
});
$('closeMyWishesBtn').addEventListener('click', () => $('myWishesModal').classList.add('hidden'));
$('myWishesModal').addEventListener('click', (e) => {
  if (e.target === $('myWishesModal')) $('myWishesModal').classList.add('hidden');
});

function renderMyWishesList() {
  const wrap = $('myWishesList');
  if (!appState.myWishes.length) {
    wrap.innerHTML = `<p class="text-muted" style="text-align:center;padding:24px 0;">Bạn chưa treo lời chúc nào. Hãy bấm "Gửi lời chúc lên cây" nhé! 🎄</p>`;
    return;
  }
  wrap.innerHTML = '';
  appState.myWishes.forEach((w) => {
    const orn = getOrnamentById(w.ornament_id);
    const el = document.createElement('div');
    el.className = 'my-wish-item';
    el.innerHTML = `
      <div class="mini-svg">${renderOrnamentSVG(orn)}</div>
      <div class="mw-body">
        <strong>${escapeHtml(orn.name)} · <span style="font-weight:400;opacity:0.75">${formatDateTime(w.created_at)}</span></strong>
        <p>${escapeHtml(w.message)}</p>
      </div>
    `;
    el.addEventListener('click', () => {
      $('myWishesModal').classList.add('hidden');
      switchView('tree');
      tree3d.focusDecoration(w.decoration_id);
      openOwnWishReader(w, { ornament_id: w.ornament_id });
    });
    wrap.appendChild(el);
  });
}

/* ============================================================================
   8. 3-STEP WISH COMPOSER & 9-CATEGORY ORNAMENT GALLERY
   ============================================================================ */
function openWishComposer() {
  appState.composer.step = 1;
  $('wishMessageInput').value = '';
  $('wishCharCounter').textContent = '0 / 600';
  $('wishAnonToggle').checked = false;
  $('wishSenderInput').disabled = false;
  if (appState.session) $('wishSenderInput').value = appState.session.display_label;

  renderCategoryTabs();
  renderOrnamentGrid();
  updateOrnamentPreview(appState.composer.selectedOrnamentId);
  syncComposerStepUI();
  $('wishModal').classList.remove('hidden');
}

function closeWishComposer() {
  $('wishModal').classList.add('hidden');
}

$('openWishComposerBtn').addEventListener('click', openWishComposer);
$('closeWishModalBtn').addEventListener('click', closeWishComposer);
$('wishModal').addEventListener('click', (e) => {
  if (e.target === $('wishModal')) closeWishComposer();
});
$('expandDrawerBtn').addEventListener('click', () => {
  $('wishDrawer').classList.toggle('expanded');
});

$('wishMessageInput').addEventListener('input', (e) => {
  $('wishCharCounter').textContent = `${e.target.value.length} / 600`;
});

$('wishAnonToggle').addEventListener('change', (e) => {
  $('wishSenderInput').disabled = e.target.checked;
});

$('inspireWishBtn').addEventListener('click', () => {
  const sample = INSPIRATION_WISHES[Math.floor(Math.random() * INSPIRATION_WISHES.length)];
  $('wishMessageInput').value = sample;
  $('wishCharCounter').textContent = `${sample.length} / 600`;
});

function syncComposerStepUI() {
  const step = appState.composer.step;
  $('stepCounterText').textContent = `${step} / 3`;
  document.querySelectorAll('.step-bar').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.step) <= step);
  });

  $('composerStep1').classList.toggle('hidden', step !== 1);
  $('composerStep2').classList.toggle('hidden', step !== 2);
  $('composerStep3').classList.toggle('hidden', step !== 3);

  $('composerBackBtn').classList.toggle('hidden', step === 1);
  $('composerNextBtn').classList.toggle('hidden', step === 3);
  $('composerSubmitBtn').classList.toggle('hidden', step !== 3);

  if (step === 1) {
    $('wishModalTitle').textContent = 'Viết lời chúc Giáng Sinh';
    $('composerNextBtn').textContent = 'Chọn vật phẩm trang trí →';
  } else if (step === 2) {
    $('wishModalTitle').textContent = 'Kho Vật Phẩm Giáng Sinh';
    $('composerNextBtn').textContent = 'Xem trước & Đặt lên cây →';
  } else {
    $('wishModalTitle').textContent = 'Xem trước lời chúc';
    populateReviewStep();
  }
}

$('composerBackBtn').addEventListener('click', () => {
  if (appState.composer.step > 1) {
    appState.composer.step--;
    syncComposerStepUI();
  }
});

$('composerNextBtn').addEventListener('click', () => {
  if (appState.composer.step === 1) {
    const msg = $('wishMessageInput').value.trim();
    if (msg.length < 2) {
      showToast('Hãy viết đôi dòng lời chúc trước khi chọn vật phẩm nhé! ✨');
      $('wishMessageInput').focus();
      return;
    }
    appState.composer.step = 2;
    syncComposerStepUI();
  } else if (appState.composer.step === 2) {
    appState.composer.step = 3;
    syncComposerStepUI();
  }
});

function populateReviewStep() {
  const orn = getOrnamentById(appState.composer.selectedOrnamentId);
  const tierInfo = TIER_LABELS[orn.tier] || TIER_LABELS.sparkle;
  const isAnon = $('wishAnonToggle').checked;
  const sender = isAnon ? 'Ẩn danh' : ($('wishSenderInput').value.trim() || appState.session?.display_label || 'Bạn');

  $('reviewOrnamentSvg').innerHTML = renderOrnamentSVG(orn);
  $('reviewTierBadge').className = `tier-badge tier-${orn.tier}`;
  $('reviewTierBadge').textContent = tierInfo.name;
  $('reviewOrnamentName').textContent = orn.name;
  $('reviewSpecialNote').classList.toggle('hidden', orn.tier !== 'starlight');
  $('reviewSenderName').textContent = sender;
  $('reviewMessageText').textContent = $('wishMessageInput').value.trim();
}

$('composerSubmitBtn').addEventListener('click', async () => {
  const btn = $('composerSubmitBtn');
  btn.disabled = true;
  const orn = getOrnamentById(appState.composer.selectedOrnamentId);
  const isAnon = $('wishAnonToggle').checked;
  const sender = $('wishSenderInput').value.trim();
  const message = $('wishMessageInput').value.trim();

  try {
    const { decoration } = await backend.createWish({
      ornament_id: orn.id,
      ornament_tier: orn.tier,
      sender_name: sender,
      is_anonymous: isAnon,
      message
    });

    appState.myWishes = await backend.getMyWishes();
    updateTreeStatsUI();
    closeWishComposer();
    switchView('tree');
    tree3d.focusDecoration(decoration.id);
    soundEngine.playWishChime();
    atmosphere.spawnStardust(window.innerWidth * 0.5, window.innerHeight * 0.45, 42, true);
    if (orn.effectType) atmosphere.triggerStarlightEffect(orn.effectType);
    showToast(`🎄 Đã treo "${orn.name}" và lời chúc của bạn lên cây thông!`);
  } catch (err) {
    showToast(err.message || 'Gửi lời chúc thất bại, vui lòng thử lại.');
  } finally {
    btn.disabled = false;
  }
});

/* --- Ornament Gallery Rendering, Search & Filters --- */
function renderCategoryTabs() {
  const bar = $('categoryTabBar');
  bar.innerHTML = '';
  ORNAMENT_CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.className = `cat-tab ${appState.composer.categoryFilter === cat.id ? 'active' : ''}`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      appState.composer.categoryFilter = cat.id;
      bar.querySelectorAll('.cat-tab').forEach((t) => t.classList.remove('active'));
      btn.classList.add('active');
      renderOrnamentGrid();
    });
    bar.appendChild(btn);
  });
}

$('tierFilterBar').addEventListener('click', (e) => {
  const btn = e.target.closest('.tier-pill');
  if (!btn) return;
  appState.composer.tierFilter = btn.dataset.tier;
  $('tierFilterBar').querySelectorAll('.tier-pill').forEach((p) => p.classList.remove('active'));
  btn.classList.add('active');
  renderOrnamentGrid();
});

$('ornamentSearchInput').addEventListener('input', (e) => {
  appState.composer.searchQuery = e.target.value.trim().toLowerCase();
  renderOrnamentGrid();
});

function updateOrnamentPreview(ornamentId) {
  const orn = getOrnamentById(ornamentId);
  const tierInfo = TIER_LABELS[orn.tier] || TIER_LABELS.sparkle;
  const catObj = ORNAMENT_CATEGORIES.find((c) => c.id === orn.category);

  $('previewGlowRing').className = `preview-orb tier-${orn.tier}`;
  $('previewSvgSlot').innerHTML = renderOrnamentSVG(orn);
  $('previewTierBadge').className = `tier-badge tier-${orn.tier}`;
  $('previewTierBadge').textContent = `${tierInfo.name} · ${tierInfo.subtitle}`;
  $('previewCatBadge').textContent = catObj ? catObj.label : orn.category;
  $('previewOrnamentName').textContent = orn.name;
  $('previewOrnamentDesc').textContent = orn.desc;
}

function renderOrnamentGrid() {
  const grid = $('ornamentGrid');
  const { categoryFilter, tierFilter, searchQuery } = appState.composer;
  const myUsedIds = new Set(appState.myWishes.map((w) => w.ornament_id));

  const filtered = ORNAMENTS.filter((o) => {
    if (appState.disabledOrnaments.has(o.id)) return false;
    if (categoryFilter === 'selected_mine' && !myUsedIds.has(o.id)) return false;
    if (categoryFilter !== 'all' && categoryFilter !== 'selected_mine' && o.category !== categoryFilter) return false;
    if (tierFilter !== 'all' && o.tier !== tierFilter) return false;
    if (searchQuery && !`${o.name} ${o.desc} ${o.category} ${o.tier}`.toLowerCase().includes(searchQuery)) return false;
    return true;
  });

  if (!filtered.length) {
    grid.innerHTML = `<p class="text-muted" style="grid-column:1/-1;text-align:center;padding:24px 0;">Không tìm thấy vật phẩm phù hợp.</p>`;
    return;
  }

  grid.innerHTML = '';
  filtered.forEach((o) => {
    const card = document.createElement('button');
    card.type = 'button';
    const isSel = o.id === appState.composer.selectedOrnamentId;
    card.className = `ornament-card tier-${o.tier} ${isSel ? 'selected' : ''}`;
    card.innerHTML = `
      <div class="ornament-art">${renderOrnamentSVG(o)}</div>
      <span class="ornament-name">${escapeHtml(o.name)}</span>
      <span class="ornament-mini-tier">${TIER_LABELS[o.tier].name}</span>
    `;
    card.addEventListener('click', () => {
      appState.composer.selectedOrnamentId = o.id;
      grid.querySelectorAll('.ornament-card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      updateOrnamentPreview(o.id);
    });
    grid.appendChild(card);
  });
}

/* ============================================================================
   9. INHERITED OWNER TYPEWRITER LETTER & HEART COLLAGE + LIGHTBOX
   ============================================================================ */
function startOwnerTypewriter() {
  clearInterval(appState.typingTimer);
  $('letterTitle').textContent = appState.settings.letter_title || 'Giáng Sinh An Lành ✨';
  $('letterTyped').textContent = '';
  appState.isTypingDone = false;

  const chars = Array.from(appState.settings.letter_body || '');
  let idx = 0;
  appState.typingTimer = setInterval(() => {
    if (idx < chars.length) {
      $('letterTyped').textContent += chars[idx++];
    } else {
      clearInterval(appState.typingTimer);
      appState.isTypingDone = true;
    }
  }, 36);
}

$('letterBodyWrap').addEventListener('click', () => {
  if (!appState.isTypingDone) {
    clearInterval(appState.typingTimer);
    $('letterTyped').textContent = appState.settings.letter_body || '';
    appState.isTypingDone = true;
  }
});
$('letterToHeartBtn').addEventListener('click', () => switchView('heart'));
$('letterToTreeBtn').addEventListener('click', () => switchView('tree'));

const HEART_CELLS = [
  [1,2],[1,3],[1,7],[1,8],
  [2,1],[2,2],[2,3],[2,4],[2,6],[2,7],[2,8],[2,9],
  [3,1],[3,2],[3,3],[3,7],[3,8],[3,9],
  [4,1],[4,2],[4,3],[4,7],[4,8],[4,9],
  [5,2],[5,3],[5,7],[5,8],
  [6,3],[6,4],[6,5],[6,6],[6,7],
  [7,5]
];

function renderHeartCollage() {
  const grid = $('heartGrid');
  const photos = appState.settings.heart_photos;
  if (!photos.length) return;
  grid.innerHTML = '';

  const featured = document.createElement('div');
  featured.className = 'heart-tile featured';
  featured.innerHTML = `<img src="${photos[0].src}" alt="Ảnh trung tâm" loading="lazy" />`;
  featured.addEventListener('click', () => openLightbox(0));
  grid.appendChild(featured);

  HEART_CELLS.forEach(([row, col], idx) => {
    const pIdx = (idx + 1) % photos.length;
    const tile = document.createElement('div');
    tile.className = 'heart-tile';
    tile.style.gridRow = row;
    tile.style.gridColumn = col;
    tile.innerHTML = `<img src="${photos[pIdx].src}" alt="Kỷ niệm ${pIdx + 1}" loading="lazy" />`;
    tile.addEventListener('click', () => openLightbox(pIdx));
    grid.appendChild(tile);
  });

  grid.querySelectorAll('.heart-tile').forEach((tile, i) => {
    setTimeout(() => tile.classList.add('show'), 25 + i * 18);
  });
}

function openLightbox(index) {
  appState.lightboxIndex = index;
  const item = appState.settings.heart_photos[index];
  if (!item) return;
  $('lbImg').src = item.src;
  $('lbCaption').textContent = item.caption || '';
  $('lightbox').classList.remove('hidden');
}

function shiftLightbox(dir) {
  const len = appState.settings.heart_photos.length;
  if (!len) return;
  appState.lightboxIndex = (appState.lightboxIndex + dir + len) % len;
  openLightbox(appState.lightboxIndex);
}

$('heartBackTreeBtn').addEventListener('click', () => switchView('tree'));
$('lbClose').addEventListener('click', () => $('lightbox').classList.add('hidden'));
$('lbPrev').addEventListener('click', () => shiftLightbox(-1));
$('lbNext').addEventListener('click', () => shiftLightbox(1));
$('lightbox').addEventListener('click', (e) => {
  if (e.target === $('lightbox')) $('lightbox').classList.add('hidden');
});

window.addEventListener('keydown', (e) => {
  if (!$('lightbox').classList.contains('hidden')) {
    if (e.key === 'ArrowRight') shiftLightbox(1);
    if (e.key === 'ArrowLeft') shiftLightbox(-1);
    if (e.key === 'Escape') $('lightbox').classList.add('hidden');
  } else if (e.key === 'Escape') {
    $('wishModal').classList.add('hidden');
    $('wishReaderModal').classList.add('hidden');
    $('myWishesModal').classList.add('hidden');
  }
});

/* ============================================================================
   10. ADMIN PORTAL (6 MANAGEMENT SECTIONS)
   ============================================================================ */
let adminCache = null;

function openAdminPortal() {
  $('accountDropdown').classList.add('hidden');
  $('adminPortal').classList.remove('hidden');
  if (backend.isAdminAuthenticated()) {
    $('adminLoginView').classList.add('hidden');
    $('adminWorkspace').classList.remove('hidden');
    loadAdminWorkspace();
  } else {
    $('adminLoginView').classList.remove('hidden');
    $('adminWorkspace').classList.add('hidden');
    $('adminPassInput').value = '';
    $('adminLoginError').classList.add('hidden');
  }
}

$('gateAdminLink').addEventListener('click', openAdminPortal);
$('openAdminFromMenuBtn').addEventListener('click', openAdminPortal);
$('closeAdminLoginBtn').addEventListener('click', () => $('adminPortal').classList.add('hidden'));
$('adminBackToTreeBtn').addEventListener('click', () => $('adminPortal').classList.add('hidden'));

$('adminLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('adminLoginError').classList.add('hidden');
  try {
    await backend.adminLogin($('adminPassInput').value);
    $('adminLoginView').classList.add('hidden');
    $('adminWorkspace').classList.remove('hidden');
    await loadAdminWorkspace();
  } catch (err) {
    $('adminLoginError').textContent = err.message || 'Đăng nhập quản trị thất bại.';
    $('adminLoginError').classList.remove('hidden');
  }
});

$('adminLogoutBtn').addEventListener('click', async () => {
  await backend.adminLogout();
  $('adminPortal').classList.add('hidden');
  showToast('Đã đăng xuất Trang Quản trị.');
});

document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.admin-nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.admin-tab').forEach((sec) => sec.classList.toggle('hidden', sec.dataset.panel !== tab));
  });
});

async function loadAdminWorkspace() {
  adminCache = await backend.adminGetOverview();
  renderAdminDashboard();
  renderAdminWishes();
  renderAdminRecipients();
  renderAdminOrnaments();
  renderAdminDevices();
  populateAdminSettings();
}

function renderAdminDashboard() {
  const { recipients, wishes, sessions } = adminCache;
  const activeSessions = sessions.filter((s) => !s.revoked_at).length;

  const ornCount = {};
  const catCount = {};
  wishes.forEach((w) => {
    ornCount[w.ornament_id] = (ornCount[w.ornament_id] || 0) + 1;
    const o = getOrnamentById(w.ornament_id);
    catCount[o.category] = (catCount[o.category] || 0) + 1;
  });

  const topOrnId = Object.entries(ornCount).sort((a, b) => b[1] - a[1])[0]?.[0];
  $('kpiParticipants').textContent = String(recipients.filter((r) => r.wish_count > 0).length);
  $('kpiWishes').textContent = String(wishes.length);
  $('kpiSessions').textContent = String(activeSessions);
  $('kpiTopOrnament').textContent = topOrnId ? getOrnamentById(topOrnId).name : '—';

  const maxCat = Math.max(1, ...Object.values(catCount));
  const statsWrap = $('adminCategoryStats');
  statsWrap.innerHTML = '';
  Object.entries(catCount).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([catId, cnt]) => {
    const catLabel = ORNAMENT_CATEGORIES.find((c) => c.id === catId)?.label || catId;
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <span>${escapeHtml(catLabel)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(cnt / maxCat) * 100}%"></div></div>
      <strong style="text-align:right">${cnt}</strong>
    `;
    statsWrap.appendChild(row);
  });

  const actWrap = $('adminRecentActivity');
  actWrap.innerHTML = wishes.slice(0, 5).map((w) => `
    <div class="activity-item">
      <span><strong>${escapeHtml(w.recipient_label)}</strong> đã treo <em>${escapeHtml(getOrnamentById(w.ornament_id).name)}</em></span>
      <small class="text-muted">${formatDateTime(w.created_at)}</small>
    </div>
  `).join('') || '<p class="text-muted">Chưa có hoạt động nào.</p>';
}

function renderAdminWishes() {
  const select = $('adminWishRecipientFilter');
  const prevVal = select.value;
  select.innerHTML = '<option value="all">Tất cả người nhận</option>' +
    adminCache.recipients.map((r) => `<option value="${r.id}">${escapeHtml(r.display_label)}</option>`).join('');
  select.value = prevVal || 'all';

  const query = $('adminWishSearch').value.trim().toLowerCase();
  const filterRec = select.value;

  const list = adminCache.wishes.filter((w) => {
    if (filterRec !== 'all' && w.recipient_id !== filterRec) return false;
    if (query && !`${w.message} ${w.sender_name} ${w.recipient_label}`.toLowerCase().includes(query)) return false;
    return true;
  });

  const wrap = $('adminWishesList');
  if (!list.length) {
    wrap.innerHTML = '<p class="text-muted">Không có lời chúc nào khớp bộ lọc.</p>';
    return;
  }

  wrap.innerHTML = '';
  list.forEach((w) => {
    const orn = getOrnamentById(w.ornament_id);
    const card = document.createElement('div');
    card.className = 'admin-wish-card';
    card.innerHTML = `
      <div class="awc-head">
        <div class="awc-svg">${renderOrnamentSVG(orn)}</div>
        <div>
          <strong style="color:var(--champagne-gold)">${escapeHtml(w.recipient_label)}</strong>
          <small class="text-muted" style="display:block">Hiển thị: ${escapeHtml(w.sender_name)} · ${escapeHtml(orn.name)}</small>
        </div>
      </div>
      <p class="awc-msg">${escapeHtml(w.message)}</p>
      <div class="awc-foot">
        <span>${formatDateTime(w.created_at)}</span>
        <button class="btn-danger-outline" style="min-height:32px;padding:4px 12px;font-size:0.76rem">Xóa</button>
      </div>
    `;
    card.querySelector('button').addEventListener('click', async () => {
      if (!confirm('Xóa lời chúc và gỡ vật phẩm này khỏi cây thông?')) return;
      await backend.adminDeleteWish(w.id);
      await loadAdminWorkspace();
      showToast('Đã xóa lời chúc.');
    });
    wrap.appendChild(card);
  });
}

$('adminWishSearch').addEventListener('input', renderAdminWishes);
$('adminWishRecipientFilter').addEventListener('change', renderAdminWishes);

function renderAdminRecipients() {
  const tbody = $('adminRecipientsBody');
  tbody.innerHTML = '';
  adminCache.recipients.forEach((r) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHtml(r.display_label)}</strong></td>
      <td><code>${escapeHtml(r.code_hint)}</code></td>
      <td>${r.wish_count}</td>
      <td><span class="status-pill ${r.is_active ? 'active' : 'revoked'}">${r.is_active ? 'Đang hoạt động' : 'Đã thu hồi'}</span></td>
      <td>${r.is_active ? '<button class="btn-danger-outline" style="min-height:32px;padding:4px 12px;font-size:0.76rem">Thu hồi mã</button>' : '—'}</td>
    `;
    const btn = tr.querySelector('button');
    if (btn) {
      btn.addEventListener('click', async () => {
        if (!confirm(`Thu hồi mã của ${r.display_label}? Mọi thiết bị dùng mã này sẽ bị đăng xuất.`)) return;
        await backend.adminRevokeRecipient(r.id);
        await loadAdminWorkspace();
        showToast(`Đã thu hồi mã của ${r.display_label}.`);
      });
    }
    tbody.appendChild(tr);
  });
}

$('createRecipientForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const display_label = $('newRecipientName').value.trim();
  const custom_code = $('newRecipientCode').value.trim();
  if (!display_label) return;
  const { plain_code } = await backend.adminCreateRecipient({ display_label, custom_code });
  $('newRecipientName').value = '';
  $('newRecipientCode').value = '';

  const banner = $('newCodeBanner');
  banner.classList.remove('hidden');
  banner.innerHTML = `
    <span>✅ Đã tạo mã cho <strong>${escapeHtml(display_label)}</strong>: <code style="font-size:1.05rem;color:#fde047">${escapeHtml(plain_code)}</code> (Hãy sao chép ngay — hệ thống chỉ lưu mã băm!)</span>
    <button type="button" class="btn-outline-gold" style="min-height:34px;padding:4px 12px">Sao chép mã</button>
  `;
  banner.querySelector('button').addEventListener('click', () => {
    navigator.clipboard?.writeText(plain_code);
    showToast('Đã sao chép mã truy cập!');
  });
  await loadAdminWorkspace();
});

function renderAdminOrnaments() {
  const disabledSet = new Set(adminCache.disabled_ornaments || []);
  const wrap = $('adminOrnamentsList');
  wrap.innerHTML = '';
  ORNAMENTS.forEach((o) => {
    const enabled = !disabledSet.has(o.id);
    const row = document.createElement('div');
    row.className = 'admin-orn-row';
    row.innerHTML = `
      <div class="admin-orn-left">
        <div class="mini-svg">${renderOrnamentSVG(o)}</div>
        <div>
          <strong style="font-size:0.84rem;display:block">${escapeHtml(o.name)}</strong>
          <small class="text-muted">${TIER_LABELS[o.tier].name}</small>
        </div>
      </div>
      <label class="toggle-row" style="padding:0;border:none;background:none">
        <input type="checkbox" ${enabled ? 'checked' : ''} />
        <span class="toggle-slider"></span>
      </label>
    `;
    row.querySelector('input').addEventListener('change', async (e) => {
      await backend.adminToggleOrnament(o.id, e.target.checked);
      if (e.target.checked) appState.disabledOrnaments.delete(o.id);
      else appState.disabledOrnaments.add(o.id);
      showToast(`${e.target.checked ? 'Đã bật' : 'Đã ẩn'} vật phẩm "${o.name}"`);
    });
    wrap.appendChild(row);
  });
}

function renderAdminDevices() {
  const tbody = $('adminDevicesBody');
  tbody.innerHTML = '';
  adminCache.sessions.forEach((s) => {
    const active = !s.revoked_at;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHtml(s.recipient_label)}</strong></td>
      <td>${escapeHtml(s.device_type)} · ${escapeHtml(s.os_name)}</td>
      <td>${escapeHtml(s.browser_name)}</td>
      <td>${formatDateTime(s.last_seen_at)}</td>
      <td>${s.remember_device ? 'Có' : 'Không'}</td>
      <td><span class="status-pill ${active ? 'active' : 'revoked'}">${active ? 'Đang hoạt động' : 'Đã thu hồi'}</span></td>
      <td>${active ? '<button class="btn-danger-outline" style="min-height:32px;padding:4px 12px;font-size:0.76rem">Thu hồi</button>' : '—'}</td>
    `;
    const btn = tr.querySelector('button');
    if (btn) {
      btn.addEventListener('click', async () => {
        await backend.adminRevokeSession(s.id);
        await loadAdminWorkspace();
        showToast(`Đã thu hồi phiên thiết bị của ${s.recipient_label}.`);
      });
    }
    tbody.appendChild(tr);
  });
}

function populateAdminSettings() {
  $('setTreeTitle').value = adminCache.settings.tree_title || '';
  $('setLetterTitle').value = adminCache.settings.letter_title || '';
  $('setLetterBody').value = adminCache.settings.letter_body || '';
}

let pendingUploadedPhotos = null;
$('setHeartPhotos').addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  pendingUploadedPhotos = files.map((file, i) => ({
    src: URL.createObjectURL(file),
    caption: `Kỷ niệm Giáng Sinh #${i + 1} ✨`,
    file
  }));
  $('setPhotoStatus').textContent = `Đã chọn ${files.length} ảnh mới (bấm Lưu để áp dụng).`;
});

$('adminSettingsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    tree_title: $('setTreeTitle').value.trim() || 'Christmas Wonderland',
    letter_title: $('setLetterTitle').value.trim() || 'Giáng Sinh An Lành ✨',
    letter_body: $('setLetterBody').value.trim()
  };
  if (pendingUploadedPhotos) payload.heart_photos = pendingUploadedPhotos;
  const saved = await backend.adminSaveSettings(payload);
  appState.settings = { ...appState.settings, ...saved };
  $('hudTreeTitle').textContent = appState.settings.tree_title;
  pendingUploadedPhotos = null;
  showToast('💾 Đã lưu cấu hình website thành công!');
});

// Boot application
bootstrap();
