// The Fashion Desk — Browser Persistence Adapter for Vercel Hosting
// Mirrors every PHP API endpoint cleanly in localStorage when deployed without PHP/MySQL.

const STORE_KEY = 'tfd_vercel_studio_db_v1';
const CUSTOM_PASS_KEY = 'tfd_custom_pass_sha256';

function todayIso(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

function nowStamp() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function createSeedDb() {
  return {
    nextId: 100,
    designer_profile: {
      id: 1,
      full_name: 'Deepanshi',
      profession: 'Fashion Designing Student',
      institution: 'Government Polytechnic Bansdeeh Ballia',
      batch: '2024–2027',
      platform_name: 'The Fashion Desk',
      tagline: 'Design Beyond Imagination',
      bio: '',
      email: '',
      phone: '',
      location: '',
      specialization: '',
      avatar_path: '',
      awards: '',
      preferences: { unit: 'in', currency: 'INR' },
    },
    collections: [
      { id: 1, title: 'Bridal Collection (Sample)', season: 'Winter Bridal', year: '2026', category: 'Bridal', status: 'In Design', description: 'Sample bridal couture capsule exploring traditional zardozi silhouettes and modern draped dupattas.', moodboard_notes: 'Warm crimson, antique champagne gold, ivory raw silk.', cover_image: '', history: [], is_sample: 1, updated_at: nowStamp() },
      { id: 2, title: 'Summer Collection (Sample)', season: 'Spring / Summer', year: '2026', category: 'Western', status: 'Concept', description: 'Sample breathable resort wear focusing on handloom cotton, linen tailoring, and soft ivory tones.', moodboard_notes: 'Sun-washed ivory, sage linen, relaxed A-line cuts.', cover_image: '', history: [], is_sample: 1, updated_at: nowStamp() },
      { id: 3, title: 'Festive Collection (Sample)', season: 'Festive', year: '2026', category: 'Ethnic', status: 'Sampling', description: 'Sample festive ethnic capsule pairing organza overlays with scalloped gota patti borders.', moodboard_notes: 'Muted rose, champagne tissue, delicate floral motifs.', cover_image: '', history: [], is_sample: 1, updated_at: nowStamp() },
      { id: 4, title: 'Indo-Western Collection (Sample)', season: 'Autumn', year: '2026', category: 'Indo-Western', status: 'Concept', description: 'Sample fusion silhouettes combining structured jackets with draped saree skirts and dhoti trousers.', moodboard_notes: 'Charcoal, ivory crepe, geometric bandhani accents.', cover_image: '', history: [], is_sample: 1, updated_at: nowStamp() },
    ],
    fabrics: [
      { id: 1, name: 'Combed Handloom Cotton (Sample)', category: 'Cotton', composition: '100% Cotton', width_cm: 112, gsm_weight: 145, supplier_name: 'Sample Handloom House', supplier_contact: '', price_per_meter: 220, stock_meters: 24.5, color_family: 'Ivory', swatch_hex: '#F4EFE6', image_path: '', notes: 'Breathable plain weave suitable for kurtis, summer dresses, and shirtings.', is_sample: 1 },
      { id: 2, name: 'Mulberry Raw Silk (Sample)', category: 'Silk', composition: '100% Mulberry Silk', width_cm: 110, gsm_weight: 160, supplier_name: 'Sample Banaras Looms', supplier_contact: '', price_per_meter: 1150, stock_meters: 14, color_family: 'Champagne', swatch_hex: '#E5D3B3', image_path: '', notes: 'Structured natural lustre ideal for bridal blouses, lehengas, and jackets.', is_sample: 1 },
      { id: 3, name: 'Pure Georgette (Sample)', category: 'Georgette', composition: '100% Viscose Georgette', width_cm: 112, gsm_weight: 95, supplier_name: 'Sample Surat Textiles', supplier_contact: '', price_per_meter: 380, stock_meters: 18, color_family: 'Muted Rose', swatch_hex: '#C99AA0', image_path: '', notes: 'Fluid crepe drape with gentle crinkle texture for sarees and flared gowns.', is_sample: 1 },
      { id: 4, name: 'Silk Chiffon (Sample)', category: 'Chiffon', composition: '100% Silk Chiffon', width_cm: 112, gsm_weight: 55, supplier_name: 'Sample Heritage Silks', supplier_contact: '', price_per_meter: 540, stock_meters: 12, color_family: 'Blush Ivory', swatch_hex: '#F3E3DE', image_path: '', notes: 'Sheer lightweight drape suitable for dupattas, scarves, and layered sleeves.', is_sample: 1 },
      { id: 5, name: 'Micro Plush Velvet (Sample)', category: 'Velvet', composition: '82% Viscose / 18% Silk', width_cm: 137, gsm_weight: 290, supplier_name: 'Sample Royal Weaves', supplier_contact: '', price_per_meter: 920, stock_meters: 8.5, color_family: 'Deep Charcoal', swatch_hex: '#2B2827', image_path: '', notes: 'Rich pile texture for winter bridal shawls, structured blouses, and evening wear.', is_sample: 1 },
      { id: 6, name: 'Indigo Twill Denim (Sample)', category: 'Denim', composition: '98% Cotton / 2% Elastane', width_cm: 150, gsm_weight: 340, supplier_name: 'Sample Ahmedabad Mills', supplier_contact: '', price_per_meter: 340, stock_meters: 16, color_family: 'Indigo Slate', swatch_hex: '#3E5168', image_path: '', notes: 'Mid-heavy twill suitable for jeans, utility jackets, and structured skirts.', is_sample: 1 },
      { id: 7, name: 'Belgian Flax Linen (Sample)', category: 'Linen', composition: '100% Linen', width_cm: 140, gsm_weight: 175, supplier_name: 'Sample Eco Loom', supplier_contact: '', price_per_meter: 680, stock_meters: 11, color_family: 'Oatmeal', swatch_hex: '#DDD2BF', image_path: '', notes: 'Crisp slub texture ideal for summer suiting, shirts, and tailored kurtas.', is_sample: 1 },
      { id: 8, name: 'Duchess Satin (Sample)', category: 'Satin', composition: '100% Polyester Satin', width_cm: 148, gsm_weight: 210, supplier_name: 'Sample Atelier Silks', supplier_contact: '', price_per_meter: 460, stock_meters: 15, color_family: 'Pearl Ivory', swatch_hex: '#EFEAE0', image_path: '', notes: 'High-sheen structured drape for evening gowns, corsets, and linings.', is_sample: 1 },
      { id: 9, name: 'Kora Silk Organza (Sample)', category: 'Organza', composition: '100% Silk Organza', width_cm: 112, gsm_weight: 48, supplier_name: 'Sample Banaras Looms', supplier_contact: '', price_per_meter: 620, stock_meters: 10, color_family: 'Champagne Mist', swatch_hex: '#EAE0CE', image_path: '', notes: 'Crisp translucent body ideal for structured ruffles, sarees, and overlays.', is_sample: 1 },
      { id: 10, name: 'Merino Suiting Wool (Sample)', category: 'Wool', composition: '100% Virgin Wool', width_cm: 150, gsm_weight: 260, supplier_name: 'Sample Ludhiana Worsted', supplier_contact: '', price_per_meter: 1280, stock_meters: 6, color_family: 'Espresso Charcoal', swatch_hex: '#3D3834', image_path: '', notes: 'Fine worsted finish for winter jackets, structured trousers, and capes.', is_sample: 1 },
    ],
    garment_designs: [
      { id: 1, style_code: 'FV-ETH-001', title: 'A-Line Scallop Kurti (Sample)', category: 'Kurti', collection_id: 3, status: 'In Review', fabric_id: 3, primary_color: '#B8868A', secondary_color: '#E8DCC8', accent_color: '#5A3A3D', pattern_key: 'paisley', config: { neckline: 'sweetheart', sleeve: 'three-quarter', collar: 'mandarin', hem: 'scalloped', silhouette: 'a-line', fit: 'tailored' }, design_notes: 'Sample festive kurti pairing muted rose georgette with champagne zari mandarin band.', version_number: 1, version_history: [{ version: 1, date: '2026-12-01', note: 'Initial silhouette & colourway' }], is_sample: 1, updated_at: nowStamp() },
      { id: 2, style_code: 'FV-WST-002', title: 'Tailored Linen Studio Shirt (Sample)', category: 'Shirts', collection_id: 2, status: 'Draft', fabric_id: 7, primary_color: '#F4EFE6', secondary_color: '#B69158', accent_color: '#1E1D1B', pattern_key: 'windowpane', config: { neckline: 'collar', sleeve: 'full', collar: 'shirt-collar', hem: 'curved', silhouette: 'straight', fit: 'relaxed' }, design_notes: 'Sample summer linen button-down with French cuff detail.', version_number: 1, version_history: [{ version: 1, date: '2026-12-01', note: 'Initial draft' }], is_sample: 1, updated_at: nowStamp() },
    ],
    jewellery_designs: [
      { id: 1, style_code: 'FV-JW-001', title: 'Royal Kundan Choker (Sample)', category: 'Choker', body_part: 'Neck', collection_id: 1, status: 'In Review', metal_finish: '22K Yellow Gold', metal_color: '#D4AF72', gem_color: '#9E2438', accent_color: '#FBF8F3', config: { craft: 'kundan', stoneShape: 'teardrop', tiers: 2, pearlDrops: true, stoneScale: 1.0 }, weight_grams: 68.5, estimated_cost: 18500, design_notes: 'Sample bridal kundan choker with pearl drop fringe and ruby cabochons.', version_number: 1, version_history: [{ version: 1, date: '2026-12-01', note: 'Initial bridal choker draft' }], is_sample: 1, updated_at: nowStamp() },
      { id: 2, style_code: 'FV-JW-002', title: 'Meenakari Chandbali Jhumka (Sample)', category: 'Chandbali', body_part: 'Ear', collection_id: 3, status: 'Draft', metal_finish: 'Antique Brass', metal_color: '#C89E54', gem_color: '#1E6F4E', accent_color: '#FBF8F3', config: { craft: 'meenakari', stoneShape: 'round', tiers: 2, pearlDrops: true, stoneScale: 1.0 }, weight_grams: 24, estimated_cost: 4200, design_notes: 'Sample festive crescent earrings with emerald enamel and ghungroo pearl drops.', version_number: 1, version_history: [{ version: 1, date: '2026-12-01', note: 'Initial chandbali draft' }], is_sample: 1, updated_at: nowStamp() },
    ],
    illustrations: [],
    color_palettes: [
      { id: 1, name: 'Atelier Ivory & Rose (Sample)', season: 'Festive 2026', harmony_type: 'Analogous', colors: ['#FAF7F2', '#E8DCC8', '#B8868A', '#B69158', '#1E1D1B'], notes: 'Signature editorial studio palette balancing warm ivory with antique gold and muted rose.', is_sample: 1 },
      { id: 2, name: 'Banaras Heritage (Sample)', season: 'Winter Bridal', harmony_type: 'Triadic', colors: ['#7A232B', '#D4AF72', '#F5EAD6', '#2C3E38', '#3A2424'], notes: 'Traditional bridal silk palette inspired by zari borders and deep maroon brocades.', is_sample: 1 },
    ],
    patterns: [
      { id: 1, name: 'Paisley Buti (Sample)', category: 'Traditional Indian', default_scale: 1, image_path: '', notes: 'Classic curved mango motif suitable for ethnic borders and yoke prints.', is_sample: 1 },
      { id: 2, name: 'Lotus Mandala Repeat (Sample)', category: 'Traditional Indian', default_scale: 1, image_path: '', notes: 'Symmetrical lotus petal tile for festive organza and dupatta placement.', is_sample: 1 },
      { id: 3, name: 'Editorial Windowpane Check (Sample)', category: 'Geometric', default_scale: 1, image_path: '', notes: 'Minimal tailoring grid for suiting wool, linen shirts, and jackets.', is_sample: 1 },
      { id: 4, name: 'Botanical Rose Vine (Sample)', category: 'Floral', default_scale: 1, image_path: '', notes: 'Delicate line-art floral repeat for summer dresses and chiffon sarees.', is_sample: 1 },
    ],
    measurements: [
      { id: 1, profile_name: 'Standard Size XS (Sample)', size_label: 'XS', unit: 'in', bust: 32, waist: 25, hip: 35, shoulder: 13.5, sleeve_length: 17, garment_length: 40, neck: 13, custom_fields: [{ label: 'Armhole', value: '15.0' }], notes: 'Standard reference body chart XS.', is_sample: 1 },
      { id: 2, profile_name: 'Standard Size S (Sample)', size_label: 'S', unit: 'in', bust: 34, waist: 27, hip: 37, shoulder: 14, sleeve_length: 17.5, garment_length: 41, neck: 13.5, custom_fields: [{ label: 'Armhole', value: '15.5' }], notes: 'Standard reference body chart S.', is_sample: 1 },
      { id: 3, profile_name: 'Standard Size M (Sample)', size_label: 'M', unit: 'in', bust: 36, waist: 29, hip: 39, shoulder: 14.5, sleeve_length: 18, garment_length: 42, neck: 14, custom_fields: [{ label: 'Armhole', value: '16.5' }], notes: 'Standard reference body chart M.', is_sample: 1 },
      { id: 4, profile_name: 'Standard Size L (Sample)', size_label: 'L', unit: 'in', bust: 38.5, waist: 31.5, hip: 41.5, shoulder: 15, sleeve_length: 18.5, garment_length: 43, neck: 14.5, custom_fields: [{ label: 'Armhole', value: '17.5' }], notes: 'Standard reference body chart L.', is_sample: 1 },
      { id: 5, profile_name: 'Standard Size XL (Sample)', size_label: 'XL', unit: 'in', bust: 41, waist: 34, hip: 44, shoulder: 15.5, sleeve_length: 19, garment_length: 44, neck: 15, custom_fields: [{ label: 'Armhole', value: '18.5' }], notes: 'Standard reference body chart XL.', is_sample: 1 },
    ],
    patterns_making: [
      { id: 1, title: 'Kurti Basic Block Pattern Record (Sample)', garment_category: 'Kurti', measurement_id: 3, template_name: 'Princess-Seam Kurti Sloper', seam_allowance_cm: 1.5, pieces: [{ name: 'Front Bodice', cut: '1 on fold', grain: 'Straight', notes: '2.5cm hem allowance' }, { name: 'Back Bodice', cut: '1 on fold', grain: 'Straight', notes: 'Keyhole neckline facing' }, { name: 'Three-Quarter Sleeve', cut: '2 mirrored', grain: 'Straight', notes: '1.5cm cuff turn' }], grading: [{ size: 'S', bust: -2, waist: -2, hip: -2 }, { size: 'M', bust: 0, waist: 0, hip: 0 }, { size: 'L', bust: 2.5, waist: 2.5, hip: 2.5 }], revisions: [{ rev: 'R1', date: '2026-12-01', summary: 'Initial sloper piece list created' }], notes: 'Manual pattern record for tracking cut pieces and seam allowances (not automated CAD drafting).', is_sample: 1 },
    ],
    tech_packs: [],
    costing_sheets: [
      { id: 1, title: 'Festive Scallop Kurti Costing (Sample)', style_number: 'FV-ETH-001', fabric_meters: 2.75, fabric_rate: 380, fabric_cost: 1045, stitching_cost: 550, embroidery_cost: 450, labour_cost: 250, accessories_cost: 180, packaging_cost: 75, overhead_cost: 100, total_cost: 2650, selling_price: 4200, profit_amount: 1550, margin_percent: 36.9, notes: 'Sample costing breakdown for studio reference.', is_sample: 1 },
    ],
    samples_production: [],
    clients: [],
    client_orders: [],
    lookbooks: [],
    trend_boards: [
      { id: 1, title: 'Zari & Organza Layering (Sample)', category: 'Bridal', season: 'Winter Bridal 2026', project_name: 'Bridal Collection (Sample)', notes: 'Reference study on lightweight organza overlays over raw silk bases.', is_sample: 1, items: [] },
      { id: 2, title: 'Handloom Tailoring Studies (Sample)', category: 'Western', season: 'Spring / Summer 2026', project_name: 'Summer Collection (Sample)', notes: 'Minimalist structured collars and breathable summer drapes.', is_sample: 1, items: [] },
    ],
    tasks_deadlines: [
      { id: 1, title: 'Complete Festive Kurti flat sketch & colourways (Sample)', task_type: 'task', module: 'Garment Design Studio', due_date: todayIso(4), priority: 'High', status: 'Pending', notes: 'Test both muted rose and ivory silk variations.', is_sample: 1 },
      { id: 2, title: 'Prepare Tech Pack BOM for Summer Linen Shirt (Sample)', task_type: 'deadline', module: 'Technical Pack Generator', due_date: todayIso(7), priority: 'High', status: 'In Progress', notes: 'Verify button counts and seam allowance specs.', is_sample: 1 },
      { id: 3, title: 'Record swatch prices from local textile market (Sample)', task_type: 'task', module: 'Fabric Library', due_date: todayIso(10), priority: 'Medium', status: 'Pending', notes: 'Update actual supplier rates before costing.', is_sample: 1 },
    ],
    activity_log: [
      { id: 1, module: 'System', action_type: 'init', title: 'The Fashion Desk Workspace Ready', details: 'Starter sample collections, fabrics, jewellery, and size charts initialized for Deepanshi.', created_at: nowStamp() },
    ],
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.designer_profile) return parsed;
    }
  } catch { /* fall through */ }
  const seed = createSeedDb();
  saveDb(seed);
  return seed;
}

function saveDb(db) {
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
}

function logAct(db, module, action_type, title, details = '') {
  db.activity_log.unshift({ id: ++db.nextId, module, action_type, title, details, created_at: nowStamp() });
  if (db.activity_log.length > 40) db.activity_log.length = 40;
}

async function sha256Hex(str) {
  const buf = new TextEncoder().encode(str);
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function handleVercelRequest(url, method = 'GET', body = null, isFormData = false) {
  const [pathPart, queryPart] = url.split('?');
  const endpoint = pathPart.replace(/^api\//, '');
  const params = new URLSearchParams(queryPart || '');
  const db = loadDb();

  // Auth route -> use real Vercel Node.js endpoint + custom passcode override support
  if (endpoint === 'auth.php') {
    if (method === 'GET') {
      const res = await fetch('/api/vercel-auth');
      return res.json();
    }
    const payload = typeof body === 'string' ? JSON.parse(body) : (body || {});
    if (payload.action === 'change_password') {
      const customHash = localStorage.getItem(CUSTOM_PASS_KEY);
      if (customHash) {
        const curHex = await sha256Hex(String(payload.current_password || ''));
        if (curHex !== customHash) throw new Error('Current passcode is incorrect.');
      } else {
        const check = await fetch('/api/vercel-auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', password: payload.current_password }),
        });
        if (!check.ok) throw new Error('Current passcode is incorrect.');
      }
      const nextHex = await sha256Hex(String(payload.new_password || ''));
      localStorage.setItem(CUSTOM_PASS_KEY, nextHex);
      logAct(db, 'Security', 'update', 'Updated studio access passcode');
      saveDb(db);
      return { ok: true, message: 'Studio passcode updated for this browser.' };
    }

    if (payload.action === 'login') {
      const customHash = localStorage.getItem(CUSTOM_PASS_KEY);
      if (customHash) {
        const entered = await sha256Hex(String(payload.password || ''));
        if (entered !== customHash) throw new Error('Incorrect passcode. Please try again.');
        return { ok: true, authenticated: true };
      }
      const res = await fetch('/api/vercel-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Incorrect passcode.');
      return json;
    }

    if (payload.action === 'logout') {
      await fetch('/api/vercel-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      }).catch(() => {});
      return { ok: true, authenticated: false };
    }
  }

  // Upload endpoint -> convert image to Data URL for browser persistence
  if (endpoint === 'upload.php') {
    if (isFormData && body instanceof FormData) {
      const dataUrl = body.get('data_url');
      if (dataUrl) return { ok: true, path: String(dataUrl), filename: 'upload.png' };
      const file = body.get('file');
      if (file instanceof File) {
        if (file.size > 3 * 1024 * 1024) throw new Error('Image exceeds 3 MB limit for cloud browser storage.');
        const urlData = await fileToDataUrl(file);
        return { ok: true, path: urlData, filename: file.name };
      }
    }
    throw new Error('No file provided.');
  }

  const data = typeof body === 'string' && body ? JSON.parse(body) : (body || {});

  if (endpoint === 'profile.php') {
    if (method === 'GET') return { ok: true, profile: db.designer_profile };
    Object.assign(db.designer_profile, data);
    logAct(db, 'Settings', 'update', 'Updated designer profile', db.designer_profile.full_name);
    saveDb(db);
    return { ok: true, profile: db.designer_profile };
  }

  if (endpoint === 'dashboard.php') {
    if (method === 'GET') {
      const notifications = [];
      db.tasks_deadlines.filter((t) => t.status !== 'Completed').slice(0, 5).forEach((u) => {
        notifications.push({ type: u.task_type === 'deadline' ? 'Deadline' : 'Task', title: u.title, meta: `Due ${u.due_date || 'Soon'} · ${u.module}`, route: 'dashboard' });
      });
      db.fabrics.filter((f) => Number(f.stock_meters) > 0 && Number(f.stock_meters) <= 8).forEach((f) => {
        notifications.push({ type: 'Low Fabric Stock', title: f.name, meta: `${f.stock_meters} m remaining`, route: 'fabrics' });
      });
      return {
        ok: true,
        profile: db.designer_profile,
        counts: {
          collections: db.collections.length,
          designs: db.garment_designs.length,
          jewellery: db.jewellery_designs.length,
          illustrations: db.illustrations.length,
          fabrics: db.fabrics.length,
          tech_packs: db.tech_packs.length,
          pending_tasks: db.tasks_deadlines.filter((t) => t.status !== 'Completed').length,
        },
        collections: db.collections.slice(0, 6),
        designs: db.garment_designs.slice(0, 6),
        illustrations: db.illustrations.slice(0, 6),
        tasks: db.tasks_deadlines,
        activity: db.activity_log.slice(0, 12),
        notifications,
      };
    }
    if (method === 'POST') {
      const id = ++db.nextId;
      db.tasks_deadlines.unshift({ id, title: data.title, task_type: data.task_type || 'task', module: data.module || 'General', due_date: data.due_date || null, priority: data.priority || 'Medium', status: data.status || 'Pending', notes: data.notes || '', is_sample: 0 });
      logAct(db, 'Dashboard', 'create', 'Added task: ' + data.title);
      saveDb(db);
      return { ok: true, id };
    }
    if (method === 'PUT') {
      const item = db.tasks_deadlines.find((x) => Number(x.id) === Number(data.id));
      if (item) Object.assign(item, data, { is_sample: 0 });
      saveDb(db);
      return { ok: true };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      db.tasks_deadlines = db.tasks_deadlines.filter((x) => Number(x.id) !== id);
      saveDb(db);
      return { ok: true };
    }
  }

  if (endpoint === 'search.php') {
    const q = (params.get('q') || '').toLowerCase();
    if (!q) return { ok: true, results: [] };
    const results = [];
    const pushMatches = (arr, type, route, getTitle, getSub) => {
      arr.forEach((x) => {
        const t = getTitle(x) || '';
        const s = getSub(x) || '';
        if (t.toLowerCase().includes(q) || s.toLowerCase().includes(q)) {
          results.push({ id: x.id, title: t, subtitle: s, type, route });
        }
      });
    };
    pushMatches(db.collections, 'Collection', 'collections', (x) => x.title, (x) => x.season);
    pushMatches(db.garment_designs, 'Garment Design', 'garments', (x) => x.title, (x) => `${x.style_code} · ${x.category}`);
    pushMatches(db.jewellery_designs, 'Jewellery Design', 'jewellery', (x) => x.title, (x) => `${x.style_code} · ${x.category} (${x.body_part})`);
    pushMatches(db.illustrations, 'Illustration', 'illustrations', (x) => x.title, (x) => x.category);
    pushMatches(db.fabrics, 'Fabric', 'fabrics', (x) => x.name, (x) => `${x.category} · ${x.composition}`);
    pushMatches(db.trend_boards, 'Trend Board', 'trends', (x) => x.title, (x) => x.category);
    pushMatches(db.clients, 'Client', 'clients', (x) => x.full_name, (x) => x.phone);
    return { ok: true, results: results.slice(0, 20) };
  }

  if (endpoint === 'trends.php') {
    if (method === 'GET') return { ok: true, boards: db.trend_boards };
    const entity = data.entity || params.get('entity') || 'board';
    if (method === 'POST') {
      const id = ++db.nextId;
      if (entity === 'item') {
        const b = db.trend_boards.find((x) => Number(x.id) === Number(data.board_id));
        if (!b) throw new Error('Board not found.');
        b.items = b.items || [];
        b.items.unshift({ id, ...data });
      } else {
        db.trend_boards.unshift({ id, ...data, items: [], is_sample: 0 });
      }
      saveDb(db);
      return { ok: true, id };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      if (entity === 'item') {
        db.trend_boards.forEach((b) => { b.items = (b.items || []).filter((it) => Number(it.id) !== id); });
      } else {
        db.trend_boards = db.trend_boards.filter((b) => Number(b.id) !== id);
      }
      saveDb(db);
      return { ok: true };
    }
  }

  if (endpoint === 'illustrations.php') {
    if (method === 'GET') {
      const id = params.get('id');
      if (id) {
        const ill = db.illustrations.find((x) => Number(x.id) === Number(id));
        if (!ill) throw new Error('Illustration not found.');
        return { ok: true, illustration: ill };
      }
      return { ok: true, illustrations: db.illustrations };
    }
    if (method === 'POST') {
      const id = ++db.nextId;
      db.illustrations.unshift({ id, ...data, thumbnail_path: data.thumbnail_data_url || '', updated_at: nowStamp(), is_sample: 0 });
      logAct(db, 'Illustration Studio', 'create', 'Saved illustration: ' + data.title);
      saveDb(db);
      return { ok: true, id, thumbnail_path: data.thumbnail_data_url || '' };
    }
    if (method === 'PUT') {
      const item = db.illustrations.find((x) => Number(x.id) === Number(data.id));
      if (item) Object.assign(item, data, { thumbnail_path: data.thumbnail_data_url || item.thumbnail_path, updated_at: nowStamp() });
      saveDb(db);
      return { ok: true, id: data.id };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      db.illustrations = db.illustrations.filter((x) => Number(x.id) !== id);
      saveDb(db);
      return { ok: true };
    }
  }

  // Generic Collection CRUD Helper for simple tables
  const simpleMap = {
    'fabrics.php': { key: 'fabrics', listKey: 'fabrics', label: 'Fabric' },
    'measurements.php': { key: 'measurements', listKey: 'measurements', label: 'Measurement' },
    'patterns.php': { key: 'patterns_making', listKey: 'patterns', label: 'Pattern' },
    'techpacks.php': { key: 'tech_packs', listKey: 'tech_packs', label: 'Tech Pack' },
    'production.php': { key: 'samples_production', listKey: 'items', label: 'Sample' },
    'portfolio.php': { key: 'lookbooks', listKey: 'lookbooks', label: 'Lookbook' },
  };
  if (simpleMap[endpoint]) {
    const cfg = simpleMap[endpoint];
    if (method === 'GET') {
      if (endpoint === 'patterns.php') {
        const rows = db[cfg.key].map((p) => ({ ...p, measurement_name: db.measurements.find((m) => Number(m.id) === Number(p.measurement_id))?.profile_name || '' }));
        return { ok: true, [cfg.listKey]: rows };
      }
      return { ok: true, [cfg.listKey]: db[cfg.key] };
    }
    if (method === 'POST') {
      const id = ++db.nextId;
      db[cfg.key].unshift({ id, ...data, is_sample: 0, updated_at: nowStamp() });
      logAct(db, cfg.label, 'create', `Created ${cfg.label}: ${data.title || data.name || data.garment_name || ''}`);
      saveDb(db);
      return { ok: true, id };
    }
    if (method === 'PUT') {
      const item = db[cfg.key].find((x) => Number(x.id) === Number(data.id));
      if (item) Object.assign(item, data, { is_sample: 0, updated_at: nowStamp() });
      saveDb(db);
      return { ok: true };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      db[cfg.key] = db[cfg.key].filter((x) => Number(x.id) !== id);
      saveDb(db);
      return { ok: true };
    }
  }

  // Garments & Jewellery (with version history)
  if (endpoint === 'garments.php' || endpoint === 'jewellery.php') {
    const key = endpoint === 'garments.php' ? 'garment_designs' : 'jewellery_designs';
    const listKey = endpoint === 'garments.php' ? 'designs' : 'jewellery';
    if (method === 'GET') return { ok: true, [listKey]: db[key] };
    if (method === 'POST') {
      const id = ++db.nextId;
      const ver = [{ version: 1, date: nowStamp(), note: data.version_note || 'Initial version', config: data.config }];
      db[key].unshift({ id, ...data, version_number: 1, version_history: ver, is_sample: 0, updated_at: nowStamp() });
      logAct(db, key, 'create', 'Saved ' + data.title);
      saveDb(db);
      return { ok: true, id, style_code: data.style_code };
    }
    if (method === 'PUT') {
      const item = db[key].find((x) => Number(x.id) === Number(data.id));
      if (!item) throw new Error('Item not found.');
      let ver = item.version_number || 1;
      const hist = Array.isArray(item.version_history) ? [...item.version_history] : [];
      if (data.save_new_version) {
        ver++;
        hist.push({ version: ver, date: nowStamp(), note: data.version_note || `Revision v${ver}`, config: data.config });
      }
      Object.assign(item, data, { version_number: ver, version_history: hist, is_sample: 0, updated_at: nowStamp() });
      saveDb(db);
      return { ok: true, version_number: ver };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      db[key] = db[key].filter((x) => Number(x.id) !== id);
      saveDb(db);
      return { ok: true };
    }
  }

  if (endpoint === 'collections.php') {
    if (method === 'GET') {
      const cols = db.collections.map((c) => ({
        ...c,
        designs: db.garment_designs.filter((d) => Number(d.collection_id) === Number(c.id)),
        illustrations: db.illustrations.filter((i) => Number(i.collection_id) === Number(c.id)),
      }));
      return { ok: true, collections: cols };
    }
    if (method === 'POST') {
      const id = ++db.nextId;
      db.collections.unshift({ id, ...data, history: [{ date: nowStamp(), event: 'Collection created' }], is_sample: 0, updated_at: nowStamp() });
      saveDb(db);
      return { ok: true, id };
    }
    if (method === 'PUT') {
      const c = db.collections.find((x) => Number(x.id) === Number(data.id));
      if (c) {
        const hist = Array.isArray(c.history) ? [...c.history, { date: nowStamp(), event: `Updated (${data.status})` }] : [];
        Object.assign(c, data, { history: hist, is_sample: 0, updated_at: nowStamp() });
      }
      saveDb(db);
      return { ok: true };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      db.collections = db.collections.filter((x) => Number(x.id) !== id);
      saveDb(db);
      return { ok: true };
    }
  }

  if (endpoint === 'palettes.php') {
    if (method === 'GET') return { ok: true, palettes: db.color_palettes, patterns: db.patterns };
    const entity = data.entity || params.get('entity') || 'palette';
    if (method === 'POST') {
      const id = ++db.nextId;
      if (entity === 'pattern') db.patterns.unshift({ id, ...data, is_sample: 0 });
      else db.color_palettes.unshift({ id, ...data, is_sample: 0 });
      saveDb(db);
      return { ok: true, id };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      if (entity === 'pattern') db.patterns = db.patterns.filter((x) => Number(x.id) !== id);
      else db.color_palettes = db.color_palettes.filter((x) => Number(x.id) !== id);
      saveDb(db);
      return { ok: true };
    }
  }

  if (endpoint === 'costing.php') {
    if (method === 'GET') return { ok: true, costings: db.costing_sheets };
    if (method === 'POST' || method === 'PUT') {
      const meters = Number(data.fabric_meters || 0);
      const rate = Number(data.fabric_rate || 0);
      const fabric_cost = +(meters * rate).toFixed(2);
      const total_cost = +(fabric_cost + Number(data.stitching_cost || 0) + Number(data.embroidery_cost || 0) + Number(data.labour_cost || 0) + Number(data.accessories_cost || 0) + Number(data.packaging_cost || 0) + Number(data.overhead_cost || 0)).toFixed(2);
      const selling_price = Number(data.selling_price || 0);
      const profit_amount = +(selling_price - total_cost).toFixed(2);
      const margin_percent = selling_price > 0 ? +((profit_amount / selling_price) * 100).toFixed(2) : 0;
      const calc = { ...data, fabric_cost, total_cost, profit_amount, margin_percent, is_sample: 0 };
      if (method === 'POST') {
        const id = ++db.nextId;
        db.costing_sheets.unshift({ id, ...calc });
        saveDb(db);
        return { ok: true, id, total_cost, profit_amount, margin_percent };
      }
      const item = db.costing_sheets.find((x) => Number(x.id) === Number(data.id));
      if (item) Object.assign(item, calc);
      saveDb(db);
      return { ok: true, total_cost, profit_amount, margin_percent };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      db.costing_sheets = db.costing_sheets.filter((x) => Number(x.id) !== id);
      saveDb(db);
      return { ok: true };
    }
  }

  if (endpoint === 'clients.php') {
    if (method === 'GET') {
      const clients = db.clients.map((c) => ({ ...c, measurement_name: db.measurements.find((m) => Number(m.id) === Number(c.measurement_id))?.profile_name || '' }));
      const orders = db.client_orders.map((o) => {
        const cl = db.clients.find((c) => Number(c.id) === Number(o.client_id)) || {};
        return { ...o, client_name: cl.full_name || '', client_phone: cl.phone || '', client_email: cl.email || '', client_address: cl.address || '' };
      });
      return { ok: true, clients, orders };
    }
    const entity = data.entity || params.get('entity') || 'client';
    if (method === 'POST' || method === 'PUT') {
      if (entity === 'order') {
        const total = Number(data.total_amount || 0);
        const adv = Number(data.advance_paid || 0);
        const balance_due = Math.max(0, +(total - adv).toFixed(2));
        const payment_status = total > 0 && balance_due <= 0 ? 'Paid' : (adv > 0 ? 'Partial' : 'Unpaid');
        if (method === 'POST') {
          const id = ++db.nextId;
          db.client_orders.unshift({ id, ...data, balance_due, payment_status, is_sample: 0 });
          saveDb(db);
          return { ok: true, id, order_number: data.order_number };
        }
        const o = db.client_orders.find((x) => Number(x.id) === Number(data.id));
        if (o) Object.assign(o, data, { balance_due, payment_status, is_sample: 0 });
        saveDb(db);
        return { ok: true };
      }
      if (method === 'POST') {
        const id = ++db.nextId;
        db.clients.unshift({ id, ...data, is_sample: 0 });
        saveDb(db);
        return { ok: true, id };
      }
      const c = db.clients.find((x) => Number(x.id) === Number(data.id));
      if (c) Object.assign(c, data, { is_sample: 0 });
      saveDb(db);
      return { ok: true };
    }
    if (method === 'DELETE') {
      const id = Number(params.get('id') || data.id);
      if (entity === 'order') db.client_orders = db.client_orders.filter((x) => Number(x.id) !== id);
      else {
        db.clients = db.clients.filter((x) => Number(x.id) !== id);
        db.client_orders = db.client_orders.filter((x) => Number(x.client_id) !== id);
      }
      saveDb(db);
      return { ok: true };
    }
  }

  if (endpoint === 'backup.php') {
    if (method === 'GET') {
      if (params.get('action') === 'export') {
        return { ok: true, backup: { app: 'The Fashion Desk', exported_at: new Date().toISOString(), tables: db } };
      }
      return { ok: true, files: [] };
    }
    if (method === 'POST') {
      if (!data.backup?.tables) throw new Error('Invalid backup file.');
      saveDb(data.backup.tables);
      return { ok: true };
    }
    if (method === 'DELETE') return { ok: true };
  }

  throw new Error('Endpoint not supported in static mode: ' + endpoint);
}
