/* ============================================================================
   js/ornaments.js
   9 Categories × 45 Distinct Christmas Ornaments (Zero Emoji Art — Pure SVG + 3D Specs)
   4 Aesthetic Tiers: Sparkle, Dazzle, Wonder, Starlight Gala (100% Free)
   ============================================================================ */

export const ORNAMENT_CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'snow_ice', label: 'SNOW & ICE' },
  { id: 'bells', label: 'CHRISTMAS BELLS' },
  { id: 'ornaments', label: 'CHRISTMAS ORNAMENTS' },
  { id: 'characters', label: 'CHRISTMAS CHARACTERS' },
  { id: 'gifts', label: 'CHRISTMAS GIFTS' },
  { id: 'lights', label: 'CHRISTMAS LIGHTS' },
  { id: 'symbols', label: 'CHRISTMAS SYMBOLS' },
  { id: 'fantasy', label: 'FANTASY COLLECTION' },
  { id: 'special', label: 'SPECIAL COLLECTION' },
  { id: 'selected_mine', label: 'Đã chọn / Của tôi' }
];

export const TIER_LABELS = {
  sparkle: { name: 'Sparkle', subtitle: 'Gỗ & Vải ấm' },
  dazzle: { name: 'Dazzle', subtitle: 'Gốm sứ & Thủy tinh' },
  wonder: { name: 'Wonder', subtitle: 'Pha lê & Ánh kim' },
  starlight: { name: 'Starlight Gala', subtitle: 'Hiệu ứng phép thuật' }
};

export const ORNAMENTS = [
  // 1. SNOW & ICE
  { id: 'snow_crystal', name: 'Bông Tuyết Pha Lê', category: 'snow_ice', tier: 'sparkle', color: '#e0f2fe', accent: '#7dd3fc', meshType: 'snowflake', desc: 'Tinh thể tuyết 6 cánh trong trẻo ánh bạc.' },
  { id: 'ice_shard', name: 'Tinh Thể Băng Lam', category: 'snow_ice', tier: 'dazzle', color: '#7dd3fc', accent: '#38bdf8', meshType: 'crystal', desc: 'Mảnh băng xanh ngọc phản chiếu ánh đèn đêm.' },
  { id: 'snow_globe', name: 'Quả Cầu Tuyết Thủy Tinh', category: 'snow_ice', tier: 'wonder', color: '#bae6fd', accent: '#f59e0b', meshType: 'snowglobe', desc: 'Cả khu rừng tuyết thu nhỏ trong quả cầu pha lê.' },
  { id: 'silver_blossom', name: 'Hoa Tuyết Bạc', category: 'snow_ice', tier: 'dazzle', color: '#f8fafc', accent: '#93c5fd', meshType: 'snowflake', desc: 'Đóa hoa mùa đông chạm khắc từ sương giá.' },
  { id: 'frost_aurora', name: 'Cực Quang Đóng Băng', category: 'snow_ice', tier: 'wonder', color: '#5eead4', accent: '#a855f7', meshType: 'crystal', desc: 'Ánh cực quang Bắc Cực lưu giữ trong khối pha lê.' },

  // 2. CHRISTMAS BELLS
  { id: 'bell_gold', name: 'Chuông Vàng Cổ Điển', category: 'bells', tier: 'sparkle', color: '#fbbf24', accent: '#dc2626', meshType: 'bell', desc: 'Chiếc chuông đồng ngân vang giai điệu an lành.' },
  { id: 'bell_silver', name: 'Chuông Bạc Ánh Trăng', category: 'bells', tier: 'dazzle', color: '#e2e8f0', accent: '#60a5fa', meshType: 'bell', desc: 'Sắc bạc thuần khiết điểm xuyết nơ xanh băng.' },
  { id: 'bell_crimson', name: 'Chuông Đỏ Nơ Nhung', category: 'bells', tier: 'sparkle', color: '#dc2626', accent: '#fde047', meshType: 'bell', desc: 'Sắc đỏ ấm áp truyền thống của đêm Giáng Sinh.' },
  { id: 'bell_twin', name: 'Chuông Đôi Ngân Vang', category: 'bells', tier: 'dazzle', color: '#f59e0b', accent: '#16a34a', meshType: 'double_bell', desc: 'Cặp chuông song đôi tượng trưng cho lời chúc trọn vẹn.' },
  { id: 'bell_crystal', name: 'Chuông Pha Lê Phát Sáng', category: 'bells', tier: 'wonder', color: '#bae6fd', accent: '#fde047', meshType: 'bell', desc: 'Chuông pha lê trong suốt tỏa quầng sáng vàng ấm.' },

  // 3. CHRISTMAS ORNAMENTS
  { id: 'bauble_ruby', name: 'Quả Châu Đỏ Ruby', category: 'ornaments', tier: 'sparkle', color: '#dc2626', accent: '#fde047', meshType: 'bauble', desc: 'Quả châu đỏ bóng loáng họa tiết sao vàng.' },
  { id: 'bauble_champagne', name: 'Quả Châu Vàng Champagne', category: 'ornaments', tier: 'dazzle', color: '#f3e5ab', accent: '#f59e0b', meshType: 'bauble', desc: 'Ánh vàng champagne thanh lịch và sang trọng.' },
  { id: 'bauble_emerald', name: 'Quả Châu Xanh Ngọc', category: 'ornaments', tier: 'sparkle', color: '#10b981', accent: '#f3e5ab', meshType: 'bauble', desc: 'Sắc xanh lục bảo hài hòa cùng tán lá thông.' },
  { id: 'orb_crystal', name: 'Quả Cầu Pha Lê', category: 'ornaments', tier: 'dazzle', color: '#e0f2fe', accent: '#c084fc', meshType: 'bauble', desc: 'Cầu thủy tinh ánh xà cừ lấp lánh đa sắc.' },
  { id: 'orb_starlight', name: 'Quả Cầu Ánh Sao', category: 'ornaments', tier: 'wonder', color: '#1e3a8a', accent: '#fde047', meshType: 'bauble', desc: 'Bầu trời sao đêm gói gọn trong quả châu xanh cobalt.' },
  { id: 'heart_ruby', name: 'Trái Tim Hồng Ngọc', category: 'ornaments', tier: 'wonder', color: '#e11d48', accent: '#fde047', meshType: 'heart_gem', desc: 'Biểu tượng yêu thương chạm viền vàng kim.' },

  // 4. CHRISTMAS CHARACTERS
  { id: 'char_reindeer', name: 'Tuần Lộc Ánh Sao', category: 'characters', tier: 'wonder', color: '#b45309', accent: '#ef4444', meshType: 'reindeer', desc: 'Chú tuần lộc mũi đỏ mang điều ước bay xa.' },
  { id: 'char_snowman', name: 'Người Tuyết Mũ Len', category: 'characters', tier: 'sparkle', color: '#f8fafc', accent: '#dc2626', meshType: 'snowman', desc: 'Người tuyết dễ thương quàng khăn đỏ ấm áp.' },
  { id: 'char_santa', name: 'Ông Già Noel', category: 'characters', tier: 'dazzle', color: '#dc2626', accent: '#fef3c7', meshType: 'santa', desc: 'Ông già Noel mang nụ cười hiền hậu và túi quà.' },
  { id: 'char_angel', name: 'Thiên Thần Tuyết', category: 'characters', tier: 'wonder', color: '#fef9c3', accent: '#bae6fd', meshType: 'angel', desc: 'Đôi cánh ánh sáng chở che cho lời chúc bình an.' },
  { id: 'char_penguin', name: 'Chim Cánh Cụt Khăn Đỏ', category: 'characters', tier: 'sparkle', color: '#1e293b', accent: '#fb923c', meshType: 'penguin', desc: 'Người bạn nhỏ phương Bắc cực kỳ đáng yêu.' },

  // 5. CHRISTMAS GIFTS
  { id: 'gift_red_gold', name: 'Hộp Quà Nơ Vàng', category: 'gifts', tier: 'sparkle', color: '#dc2626', accent: '#fde047', meshType: 'gift_box', desc: 'Hộp quà đỏ rực thắt ruy-băng vàng óng ả.' },
  { id: 'gift_emerald', name: 'Hộp Quà Xanh Thông', category: 'gifts', tier: 'sparkle', color: '#059669', accent: '#fef08a', meshType: 'gift_box', desc: 'Hộp quà xanh đậm mang hơi thở rừng mùa đông.' },
  { id: 'gift_glow', name: 'Hộp Quà Phát Sáng', category: 'gifts', tier: 'dazzle', color: '#f59e0b', accent: '#fffbeb', meshType: 'gift_box', desc: 'Ánh sáng nhiệm màu khẽ hé mở từ khe nắp hộp.' },
  { id: 'gift_velvet_bag', name: 'Túi Quà Nhung Đỏ', category: 'gifts', tier: 'dazzle', color: '#991b1b', accent: '#fbbf24', meshType: 'gift_bag', desc: 'Chiếc túi nhung buộc dây vàng đầy ắp bất ngờ.' },
  { id: 'gift_rainbow', name: 'Tháp Quà Lễ Hội', category: 'gifts', tier: 'wonder', color: '#ec4899', accent: '#38bdf8', meshType: 'gift_box', desc: 'Những hộp quà đa sắc xếp chồng rực rỡ.' },

  // 6. CHRISTMAS LIGHTS
  { id: 'light_led_warm', name: 'Chùm Đèn LED Vàng Ấm', category: 'lights', tier: 'sparkle', color: '#fde047', accent: '#f97316', meshType: 'star_lamp', desc: 'Ánh đèn sợi đốt dịu dàng như ánh nến.' },
  { id: 'light_star_lamp', name: 'Đèn Ngôi Sao Treo', category: 'lights', tier: 'dazzle', color: '#fef08a', accent: '#f59e0b', meshType: 'star_lamp', desc: 'Ngôi sao phát sáng tỏa tia ấm áp.' },
  { id: 'light_crystal_lantern', name: 'Đèn Lồng Pha Lê', category: 'lights', tier: 'wonder', color: '#7dd3fc', accent: '#fde047', meshType: 'lantern', desc: 'Đèn lồng cổ điển chiếu sáng khung cửa tuyết.' },
  { id: 'light_twinkle_cluster', name: 'Đèn Nhấp Nháy Ánh Trăng', category: 'lights', tier: 'dazzle', color: '#c4b5fd', accent: '#f8fafc', meshType: 'star_lamp', desc: 'Chùm hạt sáng lung linh đổi nhịp nhẹ nhàng.' },
  { id: 'light_sky_lantern', name: 'Đèn Lồng Trời (Sky Lanterns)', category: 'lights', tier: 'starlight', color: '#fb923c', accent: '#fde047', meshType: 'lantern', effectType: 'sky_lanterns', desc: 'Thả hàng chục đèn trời vàng rực bay lên bầu trời đêm.' },

  // 7. CHRISTMAS SYMBOLS
  { id: 'sym_candy_cane', name: 'Kẹo Gậy Bạc Hà', category: 'symbols', tier: 'sparkle', color: '#ef4444', accent: '#ffffff', meshType: 'candy_cane', desc: 'Vị ngọt ngào kinh điển của mùa lễ hội.' },
  { id: 'sym_stocking', name: 'Tất Noel Thêu Vàng', category: 'symbols', tier: 'sparkle', color: '#b91c1c', accent: '#f3e5ab', meshType: 'stocking', desc: 'Chiếc tất treo bên lò sưởi đón quà đêm đông.' },
  { id: 'sym_wreath', name: 'Vòng Nguyệt Quế Tầm Gửi', category: 'symbols', tier: 'dazzle', color: '#15803d', accent: '#dc2626', meshType: 'wreath', desc: 'Vòng lá thông xanh thắt nơ đỏ cầu chúc an khang.' },
  { id: 'sym_star', name: 'Ngôi Sao Bethlehem', category: 'symbols', tier: 'dazzle', color: '#fde047', accent: '#fffbeb', meshType: 'star', desc: 'Ánh sao dẫn lối cho mọi ước nguyện thành hiện thực.' },
  { id: 'sym_pine', name: 'Cành Thông Phủ Tuyết', category: 'symbols', tier: 'sparkle', color: '#065f46', accent: '#e2e8f0', meshType: 'pine_branch', desc: 'Nhánh thông xanh điểm quả tầm gửi đỏ mọng.' },

  // 8. FANTASY COLLECTION
  { id: 'fan_magic_orb', name: 'Quả Cầu Phép Thuật', category: 'fantasy', tier: 'wonder', color: '#a855f7', accent: '#67e8f9', meshType: 'magic_orb', desc: 'Xoáy năng lượng tím lam huyền bí xoay tròn.' },
  { id: 'fan_galaxy_star', name: 'Ngôi Sao Thiên Hà', category: 'fantasy', tier: 'wonder', color: '#38bdf8', accent: '#f472b6', meshType: 'star', desc: 'Ánh sao vũ trụ mang sắc màu ngân hà.' },
  { id: 'fan_aurora_crystal', name: 'Pha Lê Cực Quang', category: 'fantasy', tier: 'wonder', color: '#34d399', accent: '#c084fc', meshType: 'crystal', desc: 'Tinh thể phát quang chuyển sắc xanh ngọc và tím.' },
  { id: 'fan_sky_whale', name: 'Cá Voi Bầu Trời (Sky Whale)', category: 'fantasy', tier: 'starlight', color: '#38bdf8', accent: '#f8fafc', meshType: 'whale', effectType: 'aurora_burst', desc: 'Chú cá voi đội mũ Noel bơi giữa biển cực quang rực rỡ.' },
  { id: 'fan_ice_phoenix', name: 'Phượng Hoàng Băng (Ice Phoenix)', category: 'fantasy', tier: 'starlight', color: '#bae6fd', accent: '#fde047', meshType: 'phoenix', effectType: 'aurora_burst', desc: 'Đôi cánh băng tinh khiết tỏa ánh hào quang Bắc Cực.' },

  // 9. SPECIAL COLLECTION (Starlight Gala)
  { id: 'spc_golden_sleigh', name: 'Xe Trượt Tuyết Vàng', category: 'special', tier: 'starlight', color: '#f59e0b', accent: '#dc2626', meshType: 'sleigh', effectType: 'golden_sleigh', desc: 'Cỗ xe vàng kim lướt qua bầu trời rải bụi sao.' },
  { id: 'spc_meteor_shower', name: 'Mưa Sao Băng (Meteor Shower)', category: 'special', tier: 'starlight', color: '#fde047', accent: '#38bdf8', meshType: 'star', effectType: 'meteor_shower', desc: 'Kích hoạt trận mưa sao băng rực sáng toàn màn hình.' },
  { id: 'spc_grand_fireworks', name: 'Pháo Hoa Đêm Đông', category: 'special', tier: 'starlight', color: '#f43f5e', accent: '#fde047', meshType: 'magic_orb', effectType: 'fireworks', desc: 'Màn pháo hoa vàng đỏ nở rộ chúc mừng lời ước.' },
  { id: 'spc_winter_universe', name: 'Vũ Trụ Mùa Đông', category: 'special', tier: 'starlight', color: '#10b981', accent: '#fde047', meshType: 'tree_mini', effectType: 'fireworks', desc: 'Tuyệt phẩm cây thông pha lê thu nhỏ kết hợp ánh sao.' }
];

export function getOrnamentById(id) {
  return ORNAMENTS.find((o) => o.id === id) || ORNAMENTS[0];
}

/* ============================================================================
   CUSTOM VECTOR SVG ILLUSTRATION ENGINE (No Emoji Icons!)
   Generates crisp jewel-toned vector art with hanging cap, gradients & specular shine
   ============================================================================ */
export function renderOrnamentSVG(ornament) {
  const o = typeof ornament === 'string' ? getOrnamentById(ornament) : ornament;
  const uid = `g_${o.id}_${Math.random().toString(36).slice(2, 6)}`;
  const c1 = o.color;
  const c2 = o.accent;

  const hanger = `
    <circle cx="32" cy="6" r="3.4" fill="none" stroke="#f3e5ab" stroke-width="1.8"/>
    <rect x="27.5" y="9" width="9" height="4.5" rx="1.5" fill="url(#${uid}_gold)"/>
  `;

  const commonDefs = `
    <defs>
      <linearGradient id="${uid}_gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#92400e"/>
      </linearGradient>
      <radialGradient id="${uid}_main" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
        <stop offset="28%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}" stop-opacity="0.95"/>
      </radialGradient>
      <linearGradient id="${uid}_lin" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
  `;

  let body = '';

  switch (o.meshType) {
    case 'snowflake':
      body = `
        <g transform="translate(32,35)" stroke="url(#${uid}_lin)" stroke-linecap="round">
          ${[0, 60, 120, 180, 240, 300].map(a => `
            <g transform="rotate(${a})">
              <line x1="0" y1="0" x2="0" y2="-21" stroke-width="2.4"/>
              <line x1="0" y1="-10" x2="-5" y2="-14" stroke-width="1.8"/>
              <line x1="0" y1="-10" x2="5" y2="-14" stroke-width="1.8"/>
              <line x1="0" y1="-16" x2="-3.5" y2="-19" stroke-width="1.5"/>
              <line x1="0" y1="-16" x2="3.5" y2="-19" stroke-width="1.5"/>
            </g>`).join('')}
          <circle r="4.5" fill="#ffffff" stroke="${c2}" stroke-width="1.5"/>
        </g>`;
      break;

    case 'crystal':
      body = `
        ${hanger}
        <polygon points="32,12 46,32 32,59 18,32" fill="url(#${uid}_main)" stroke="#ffffff" stroke-opacity="0.6" stroke-width="1.2"/>
        <polygon points="32,12 39,32 32,59 32,32" fill="#ffffff" opacity="0.28"/>
        <line x1="18" y1="32" x2="46" y2="32" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1"/>
      `;
      break;

    case 'snowglobe':
      body = `
        ${hanger}
        <circle cx="32" cy="34" r="20" fill="url(#${uid}_main)" stroke="#e0f2fe" stroke-width="1.5"/>
        <polygon points="32,20 23,40 41,40" fill="#0f5132"/>
        <polygon points="32,20 27,31 37,31" fill="#e2e8f0" opacity="0.8"/>
        <circle cx="24" cy="27" r="1.4" fill="#fff"/><circle cx="39" cy="25" r="1.2" fill="#fff"/><circle cx="37" cy="33" r="1.5" fill="#fff"/>
        <path d="M18,48 Q32,44 46,48 L44,56 Q32,59 20,56 Z" fill="url(#${uid}_gold)"/>
        <ellipse cx="25" cy="24" rx="5" ry="3" transform="rotate(-30 25 24)" fill="#ffffff" opacity="0.45"/>
      `;
      break;

    case 'bell':
      body = `
        ${hanger}
        <path d="M32,15 C21,15 18,26 16,38 L12,48 L52,48 L48,38 C46,26 43,15 32,15 Z" fill="url(#${uid}_main)" stroke="#fef08a" stroke-opacity="0.55" stroke-width="1.2"/>
        <ellipse cx="32" cy="48" rx="20" ry="4.5" fill="${c2}" opacity="0.75"/>
        <circle cx="32" cy="52.5" r="4.2" fill="url(#${uid}_gold)"/>
        <path d="M24,18 Q32,23 40,18" stroke="${c2}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      `;
      break;

    case 'double_bell':
      body = `
        <g transform="translate(-7,2) rotate(-14 32 32)">
          <path d="M32,16 C23,16 20,26 18,37 L15,46 L49,46 L46,37 C44,26 41,16 32,16 Z" fill="url(#${uid}_gold)" stroke="#fff3c4" stroke-width="1"/>
          <circle cx="32" cy="49" r="3.5" fill="#b45309"/>
        </g>
        <g transform="translate(8,4) rotate(14 32 32)">
          <path d="M32,16 C23,16 20,26 18,37 L15,46 L49,46 L46,37 C44,26 41,16 32,16 Z" fill="url(#${uid}_main)" stroke="#fff3c4" stroke-width="1"/>
          <circle cx="32" cy="49" r="3.5" fill="#b45309"/>
        </g>
        <path d="M24,17 Q32,10 40,17 Q32,23 24,17 Z" fill="#dc2626"/>
        <circle cx="32" cy="17" r="3.5" fill="#fde047"/>
      `;
      break;

    case 'bauble':
      body = `
        ${hanger}
        <circle cx="32" cy="36" r="21" fill="url(#${uid}_main)" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.2"/>
        <path d="M13,34 Q32,42 51,34" fill="none" stroke="${c2}" stroke-width="2.4" opacity="0.85"/>
        <circle cx="24" cy="27" r="4.5" fill="#ffffff" opacity="0.45"/>
        <circle cx="32" cy="44" r="2.2" fill="#fffbeb" opacity="0.9"/>
        <circle cx="23" cy="41" r="1.6" fill="#fffbeb" opacity="0.85"/>
        <circle cx="41" cy="41" r="1.6" fill="#fffbeb" opacity="0.85"/>
      `;
      break;

    case 'heart_gem':
      body = `
        ${hanger}
        <path d="M32,56 C32,56 11,42 11,27 C11,18 18,13 24.5,15 C28.5,16.2 31,19.5 32,22 C33,19.5 35.5,16.2 39.5,15 C46,13 53,18 53,27 C53,42 32,56 32,56 Z" fill="url(#${uid}_main)" stroke="url(#${uid}_gold)" stroke-width="2"/>
        <ellipse cx="22" cy="24" rx="4.5" ry="2.5" transform="rotate(-35 22 24)" fill="#ffffff" opacity="0.5"/>
      `;
      break;

    case 'snowman':
      body = `
        <circle cx="32" cy="45" r="13.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
        <circle cx="32" cy="26" r="9.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
        <rect x="22" y="15" width="20" height="3.2" rx="1.5" fill="#1e293b"/>
        <rect x="25.5" y="7" width="13" height="9" rx="2" fill="#1e293b"/>
        <rect x="25.5" y="13" width="13" height="2.4" fill="#dc2626"/>
        <path d="M22,33 Q32,37 42,33 L42,37 Q32,40 22,37 Z" fill="${c2}"/>
        <rect x="36" y="35" width="4.5" height="10" rx="2" fill="${c2}"/>
        <circle cx="29" cy="24.5" r="1.4" fill="#0f172a"/><circle cx="35" cy="24.5" r="1.4" fill="#0f172a"/>
        <polygon points="32,26 39,28 32,29.5" fill="#f97316"/>
        <circle cx="32" cy="43" r="1.5" fill="#0f172a"/><circle cx="32" cy="49" r="1.5" fill="#0f172a"/>
      `;
      break;

    case 'reindeer':
      body = `
        <path d="M23,20 L18,9 M18,9 L14,12 M18,9 L21,6 M41,20 L46,9 M46,9 L50,12 M46,9 L43,6" stroke="#fde68a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <ellipse cx="32" cy="37" rx="16" ry="17" fill="url(#${uid}_lin)"/>
        <ellipse cx="32" cy="43" rx="11" ry="9" fill="#fed7aa"/>
        <circle cx="25.5" cy="32" r="2.2" fill="#1c1917"/><circle cx="38.5" cy="32" r="2.2" fill="#1c1917"/>
        <circle cx="32" cy="40" r="4.5" fill="#ef4444"/>
        <circle cx="30.5" cy="38.5" r="1.4" fill="#ffffff" opacity="0.7"/>
        <path d="M20,51 Q32,57 44,51" stroke="#dc2626" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="32" cy="54" r="3" fill="#fde047"/>
      `;
      break;

    case 'santa':
      body = `
        <path d="M16,25 C18,10 38,6 49,21 L47,26 Z" fill="#dc2626"/>
        <circle cx="49" cy="22" r="4" fill="#ffffff"/>
        <rect x="16" y="22" width="32" height="6" rx="3" fill="#ffffff"/>
        <circle cx="32" cy="36" r="13" fill="#fed7aa"/>
        <path d="M18,37 C18,52 26,58 32,58 C38,58 46,52 46,37 C41,42 36,41 32,40 C28,41 23,42 18,37 Z" fill="#ffffff"/>
        <circle cx="27" cy="33" r="1.8" fill="#1e293b"/><circle cx="37" cy="33" r="1.8" fill="#1e293b"/>
        <circle cx="32" cy="37" r="2.6" fill="#fb7185"/>
      `;
      break;

    case 'angel':
      body = `
        <ellipse cx="32" cy="12" rx="9" ry="3" fill="none" stroke="#fde047" stroke-width="2"/>
        <path d="M28,32 C12,24 8,36 16,44 C20,47 26,43 28,39 Z" fill="#e0f2fe" opacity="0.9"/>
        <path d="M36,32 C52,24 56,36 48,44 C44,47 38,43 36,39 Z" fill="#e0f2fe" opacity="0.9"/>
        <polygon points="32,27 20,56 44,56" fill="url(#${uid}_main)"/>
        <circle cx="32" cy="22" r="7" fill="#fef3c7"/>
        <circle cx="32" cy="40" r="3" fill="#fde047"/>
      `;
      break;

    case 'penguin':
      body = `
        <ellipse cx="32" cy="38" rx="16" ry="19" fill="#1e293b"/>
        <ellipse cx="32" cy="41" rx="11" ry="14" fill="#f8fafc"/>
        <path d="M18,24 C22,12 42,12 46,24 Z" fill="#dc2626"/>
        <circle cx="32" cy="11" r="3.5" fill="#ffffff"/>
        <circle cx="27" cy="29" r="1.8" fill="#0f172a"/><circle cx="37" cy="29" r="1.8" fill="#0f172a"/>
        <polygon points="29,32 35,32 32,36" fill="#f97316"/>
        <rect x="20" y="36" width="24" height="5" rx="2.5" fill="#dc2626"/>
      `;
      break;

    case 'gift_box':
      body = `
        <rect x="13" y="24" width="38" height="32" rx="4" fill="url(#${uid}_lin)" stroke="#fff" stroke-opacity="0.22" stroke-width="1"/>
        <rect x="10" y="19" width="44" height="9" rx="3" fill="${c1}" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1"/>
        <rect x="28.5" y="19" width="7" height="37" fill="${c2}"/>
        <rect x="13" y="36" width="38" height="6" fill="${c2}"/>
        <path d="M32,19 C22,9 15,16 25,20 M32,19 C42,9 49,16 39,20" fill="none" stroke="${c2}" stroke-width="3.2" stroke-linecap="round"/>
      `;
      break;

    case 'gift_bag':
      body = `
        <path d="M22,20 C14,28 13,44 18,54 C24,58 40,58 46,54 C51,44 50,28 42,20 Z" fill="url(#${uid}_lin)"/>
        <path d="M20,14 L26,21 L38,21 L44,14 Q32,17 20,14 Z" fill="${c1}"/>
        <rect x="22" y="19" width="20" height="4.5" rx="2" fill="${c2}"/>
        <circle cx="32" cy="39" r="5" fill="${c2}" opacity="0.85"/>
      `;
      break;

    case 'lantern':
      body = `
        ${hanger}
        <polygon points="18,22 32,13 46,22" fill="url(#${uid}_gold)"/>
        <rect x="19" y="22" width="26" height="29" rx="4" fill="url(#${uid}_main)" stroke="#fde047" stroke-width="1.8"/>
        <path d="M32,28 C36,34 36,41 32,44 C28,41 28,34 32,28 Z" fill="#fffbeb"/>
        <rect x="16" y="51" width="32" height="5" rx="2" fill="url(#${uid}_gold)"/>
      `;
      break;

    case 'candy_cane':
      body = `
        <path d="M40,54 L40,24 C40,12 22,12 22,23" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
        <path d="M40,54 L40,24 C40,12 22,12 22,23" fill="none" stroke="${c1}" stroke-width="10" stroke-dasharray="6 7" stroke-linecap="butt"/>
        <path d="M32,24 Q40,29 48,24" stroke="#16a34a" stroke-width="3" fill="none" stroke-linecap="round"/>
      `;
      break;

    case 'stocking':
      body = `
        <path d="M24,13 L42,13 L42,37 C42,46 37,55 24,55 C16,55 13,49 16,43 C18,39 24,38 24,34 Z" fill="url(#${uid}_lin)" stroke="#fde68a" stroke-opacity="0.4" stroke-width="1.2"/>
        <rect x="21" y="10" width="24" height="9" rx="4" fill="#f8fafc"/>
        <circle cx="20" cy="48" r="5" fill="${c2}" opacity="0.85"/>
      `;
      break;

    case 'wreath':
      body = `
        <circle cx="32" cy="34" r="19" fill="none" stroke="#15803d" stroke-width="10"/>
        <circle cx="32" cy="34" r="19" fill="none" stroke="#22c55e" stroke-width="5" stroke-dasharray="5 6"/>
        <circle cx="20" cy="24" r="2.6" fill="#ef4444"/><circle cx="44" cy="24" r="2.6" fill="#ef4444"/>
        <circle cx="17" cy="41" r="2.6" fill="#fde047"/><circle cx="47" cy="41" r="2.6" fill="#fde047"/>
        <path d="M24,16 Q32,10 40,16 Q32,22 24,16 Z" fill="#dc2626"/>
        <circle cx="32" cy="16" r="3.2" fill="#fde047"/>
      `;
      break;

    case 'pine_branch':
      body = `
        <path d="M12,48 Q30,30 52,16" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M18,43 L14,28 M24,37 L22,22 M32,31 L30,16 M40,25 L41,12 M22,40 L37,43 M30,33 L45,35 M38,26 L51,28" stroke="#10b981" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="28" cy="35" r="3.5" fill="#dc2626"/><circle cx="34" cy="37" r="3.5" fill="#ef4444"/><circle cx="31" cy="31" r="3.2" fill="#dc2626"/>
      `;
      break;

    case 'whale':
      body = `
        <path d="M11,37 C14,23 33,20 44,29 C49,33 52,32 56,27 C55,36 51,40 44,41 C38,49 16,49 11,37 Z" fill="url(#${uid}_main)"/>
        <path d="M14,41 Q28,48 41,42" fill="#e0f2fe" opacity="0.8"/>
        <circle cx="21" cy="34" r="2" fill="#0f172a"/>
        <path d="M21,24 L29,12 L35,23 Z" fill="#dc2626"/>
        <circle cx="29" cy="11" r="2.8" fill="#ffffff"/>
      `;
      break;

    case 'phoenix':
      body = `
        <path d="M32,14 L37,26 L55,20 L42,35 L50,52 L32,42 L14,52 L22,35 L9,20 L27,26 Z" fill="url(#${uid}_main)" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.2"/>
        <circle cx="32" cy="32" r="5" fill="#fde047"/>
      `;
      break;

    case 'sleigh':
      body = `
        <path d="M12,48 L48,48 Q56,48 56,38 Q56,33 51,35" fill="none" stroke="url(#${uid}_gold)" stroke-width="3" stroke-linecap="round"/>
        <path d="M13,26 Q15,43 28,43 L46,43 Q53,43 53,30 Q46,28 42,33 L26,33 Q19,25 13,26 Z" fill="${c2}" stroke="#fde047" stroke-width="1.8"/>
        <circle cx="24" cy="26" r="6" fill="#92400e"/>
        <rect x="27" y="21" width="9" height="9" rx="1.5" fill="#10b981"/>
        <rect x="30.5" y="21" width="2" height="9" fill="#fde047"/>
      `;
      break;

    case 'tree_mini':
      body = `
        <polygon points="32,10 19,28 45,28" fill="#10b981"/>
        <polygon points="32,20 15,41 49,41" fill="#059669"/>
        <polygon points="32,31 11,53 53,53" fill="#047857"/>
        <rect x="29" y="53" width="6" height="6" rx="1" fill="#92400e"/>
        <polygon points="32,4 34,9 39,9.5 35,13 36.5,18 32,15 27.5,18 29,13 25,9.5 30,9" fill="#fde047"/>
        <circle cx="27" cy="32" r="2.2" fill="#ef4444"/><circle cx="37" cy="36" r="2.2" fill="#fde047"/><circle cx="24" cy="46" r="2.2" fill="#38bdf8"/><circle cx="40" cy="47" r="2.2" fill="#f472b6"/>
      `;
      break;

    case 'magic_orb':
      body = `
        ${hanger}
        <circle cx="32" cy="36" r="20" fill="url(#${uid}_main)" stroke="#fde047" stroke-opacity="0.65" stroke-width="1.6"/>
        <ellipse cx="32" cy="36" rx="23" ry="7" transform="rotate(-24 32 36)" fill="none" stroke="#fde047" stroke-width="2" opacity="0.85"/>
        <circle cx="32" cy="36" r="5" fill="#ffffff" opacity="0.85"/>
      `;
      break;

    case 'star':
    case 'star_lamp':
    default:
      body = `
        ${hanger}
        <polygon points="32,12 37.8,26 53,27.5 41.5,37.5 45,52.5 32,44.5 19,52.5 22.5,37.5 11,27.5 26.2,26" fill="url(#${uid}_main)" stroke="#fffbeb" stroke-opacity="0.7" stroke-width="1.3"/>
        <circle cx="32" cy="34" r="4.5" fill="#ffffff" opacity="0.8"/>
      `;
      break;
  }

  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${commonDefs}${body}</svg>`;
}
