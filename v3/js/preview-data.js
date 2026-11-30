/* =========================================================
   PREVIEW ONLY — demo articles for the Insight & Guide pages.
   In WordPress this list comes from 文章 (Posts):
   category = 設計理念 / 業主需知, tags = #hashtags.
   ========================================================= */
const IMG = 'assets/uploads/2026/06/';
const IMGS = {
  living:   IMG + 'p1-g1-scaled.jpg',
  bath:     IMG + 'p2-g4-scaled.jpg',
  kitchen:  IMG + 'p3-g2.jpg',
  bedroom:  IMG + 'p4-g3.jpg',
  office:   IMG + 'p1-g4-scaled.jpg',
  light:    IMG + 'p5-g2-scaled.jpg',
  dining:   IMG + 'p6-g2-scaled.jpg',
  hero:     IMG + 'p1-hero-scaled.jpg'
};

/* tag slug -> label */
const TAGS = {
  'living-space': { en: 'Living Space', zh: 'Living Space' },
  'bathroom':     { en: 'Bathroom',     zh: 'Bathroom' },
  'kitchen':      { en: 'Kitchen',      zh: 'Kitchen' },
  'bedroom':      { en: 'Bedroom',      zh: 'Bedroom' },
  'office':       { en: 'Office',       zh: 'Office' },
  'lighting':     { en: 'Lighting',     zh: 'Lighting' },
  'budget':       { en: 'Budget',       zh: 'Budget' }
};

/* section slug -> label (= WordPress category) */
const SECTIONS = {
  'design-concept': { en: 'Design Concept', zh: '設計理念' },
  'owner-guide':    { en: 'Owner’s Guide',  zh: '業主需知' }
};

const EX_ZH = '香港的氣候多變，由潮濕的夏季到相對涼爽的冬季，考慮氣候是獨立屋室內設計的首要因素。選擇適當的材料和色彩，確保在不同的季節中都能維持室內的舒適度。舉凡透氣性好的材質、清爽的色調都是不錯的選擇。';
const EX_EN = 'Hong Kong’s climate swings from humid summers to cool winters, so climate is the first thing to consider in a house interior. Choosing suitable materials and colours keeps the home comfortable in every season — breathable finishes and fresh tones are good choices.';

let _id = 0;
const A = (section, zh, en, img, tags, date) => ({
  id: ++_id, section, title: { zh, en }, img, tags, date,
  excerpt: { zh: EX_ZH, en: EX_EN }
});

const ARTICLES = [
  /* ---------- 設計理念 (12 → 6 pages × 2) ---------- */
  A('design-concept', '2026 辦公室設計：彈性空間成為新常態', '2026 Office Design: Flexible Space Is the New Normal', IMGS.office,  ['office','living-space'], '22 JUN 2027'),
  A('design-concept', '室內設計你必須知 — 獨立屋設計篇',   'What You Must Know: Designing a House',               IMGS.bath,    ['bathroom','living-space'], '18 JUN 2027'),
  A('design-concept', '充分考慮香港氣候特點',               'Designing for Hong Kong’s Climate',                   IMGS.living,  ['living-space'], '10 JUN 2027'),
  A('design-concept', '最大化自然光線的運用',               'Making the Most of Natural Light',                    IMGS.light,   ['lighting','bathroom'], '02 JUN 2027'),
  A('design-concept', '多功能家具的精明選擇',               'Choosing Multi-functional Furniture',                 IMGS.dining,  ['living-space'], '25 MAY 2027'),
  A('design-concept', '小戶型收納設計要點',                 'Storage Ideas for Compact Homes',                     IMGS.bedroom, ['bedroom'], '18 MAY 2027'),
  A('design-concept', '廚房動線規劃三原則',                 'Three Rules for Kitchen Workflow',                    IMGS.kitchen, ['kitchen'], '09 MAY 2027'),
  A('design-concept', '浴室防潮材料怎樣選',                 'Moisture-proof Materials for Bathrooms',              IMGS.bath,    ['bathroom'], '30 APR 2027'),
  A('design-concept', '睡房照明的層次感',                   'Layered Lighting in the Bedroom',                     IMGS.bedroom, ['bedroom','lighting'], '21 APR 2027'),
  A('design-concept', '開放式客廳的分區技巧',               'Zoning an Open-plan Living Room',                     IMGS.living,  ['living-space'], '12 APR 2027'),
  A('design-concept', '色彩與空間的心理感受',               'Colour and How a Space Feels',                        IMGS.dining,  ['living-space','lighting'], '03 APR 2027'),
  A('design-concept', '天然石材的選擇與保養',               'Choosing and Caring for Natural Stone',               IMGS.kitchen, ['kitchen','bathroom'], '25 MAR 2027'),

  /* ---------- 業主需知 (10 → 5 pages × 2) ---------- */
  A('owner-guide', '充分考慮香港氣候特點',                  'Designing for Hong Kong’s Climate',                   IMGS.living,  ['living-space'], '20 JUN 2027'),
  A('owner-guide', '最大化自然光線的運用',                  'Making the Most of Natural Light',                    IMGS.bath,    ['bathroom','lighting'], '14 JUN 2027'),
  A('owner-guide', '裝修預算應該怎樣分配？',                'How Should You Split a Renovation Budget?',           IMGS.dining,  ['budget'], '06 JUN 2027'),
  A('owner-guide', '一般住宅工程要多久？',                  'How Long Does a Home Renovation Take?',               IMGS.living,  ['budget','living-space'], '28 MAY 2027'),
  A('owner-guide', '收樓驗收清單',                          'Handover Inspection Checklist',                       IMGS.kitchen, ['kitchen','bathroom'], '19 MAY 2027'),
  A('owner-guide', '揀設計師前要問的 5 個問題',             '5 Questions to Ask Before Hiring a Designer',         IMGS.office,  ['office'], '10 MAY 2027'),
  A('owner-guide', '舊樓翻新注意事項',                      'Things to Know When Renovating an Old Flat',          IMGS.bath,    ['bathroom'], '01 MAY 2027'),
  A('owner-guide', '訂造傢俬的流程',                        'How Custom Furniture Is Made',                        IMGS.bedroom, ['bedroom'], '22 APR 2027'),
  A('owner-guide', '冷氣與電掣位置規劃',                    'Planning Air-con and Socket Positions',               IMGS.light,   ['lighting','living-space'], '13 APR 2027'),
  A('owner-guide', '入伙前的清潔與準備',                    'Cleaning and Prep Before Moving In',                  IMGS.living,  ['living-space'], '04 APR 2027')
];

/* number inside its own section: 設計理念01, 02 … */
(function(){
  const n = {};
  ARTICLES.forEach(a => { n[a.section] = (n[a.section] || 0) + 1; a.num = n[a.section]; });
})();
