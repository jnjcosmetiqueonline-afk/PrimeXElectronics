import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

// ──────────────────────────────────────────────
// CATEGORIES
// ──────────────────────────────────────────────
const categories = [
  { name: "Smartphones", slug: "smartphones", description: "Latest flagship and mid-range smartphones from top brands", image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80", sort_order: 1, is_active: true },
  { name: "Laptops",     slug: "laptops",     description: "Powerful laptops for work, gaming, and creativity",          image_url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80", sort_order: 2, is_active: true },
  { name: "Audio",       slug: "audio",       description: "Premium headphones, earbuds, and speakers",                  image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80", sort_order: 3, is_active: true },
  { name: "Wearables",   slug: "wearables",   description: "Smartwatches and fitness trackers",                          image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80", sort_order: 4, is_active: true },
  { name: "Tablets",     slug: "tablets",     description: "iPads and Android tablets for work and entertainment",       image_url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80", sort_order: 5, is_active: true },
  { name: "Accessories", slug: "accessories", description: "Chargers, cables, cases, and more",                         image_url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80", sort_order: 6, is_active: true },
];

console.log("Upserting categories...");
const { data: catData, error: catErr } = await supabase
  .from("categories")
  .upsert(categories, { onConflict: "slug" })
  .select("id, slug");
if (catErr) { console.error("Category error:", catErr); process.exit(1); }

const catIds = {};
for (const c of catData) catIds[c.slug] = c.id;
console.log(`  ✓ ${catData.length} categories`);

// ──────────────────────────────────────────────
// BRANDS
// ──────────────────────────────────────────────
const brands = [
  { name: "Apple",   slug: "apple",   description: "Think Different",                   logo_url: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=200&q=80", website: "https://apple.com",          is_featured: true,  sort_order: 1 },
  { name: "Samsung", slug: "samsung", description: "Do What You Can't",                 logo_url: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=200&q=80", website: "https://samsung.com",        is_featured: true,  sort_order: 2 },
  { name: "Sony",    slug: "sony",    description: "Be Moved",                          logo_url: "https://images.unsplash.com/photo-1545127398-14699872a92d?w=200&q=80", website: "https://sony.com",           is_featured: true,  sort_order: 3 },
  { name: "Dell",    slug: "dell",    description: "Yours Is Here",                     logo_url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=200&q=80", website: "https://dell.com",           is_featured: true,  sort_order: 4 },
  { name: "Bose",    slug: "bose",    description: "Better Sound Through Research",     logo_url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&q=80", website: "https://bose.com",           is_featured: true,  sort_order: 5 },
  { name: "Google",  slug: "google",  description: "Organize the World's Information",  logo_url: "https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=200&q=80", website: "https://store.google.com",   is_featured: false, sort_order: 6 },
  { name: "Anker",   slug: "anker",   description: "Charging Innovation",               logo_url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=200&q=80", website: "https://anker.com",          is_featured: false, sort_order: 7 },
];

console.log("Upserting brands...");
const { data: brandData, error: brandErr } = await supabase
  .from("brands")
  .upsert(brands, { onConflict: "slug" })
  .select("id, slug");
if (brandErr) { console.error("Brand error:", brandErr); process.exit(1); }

const brandIds = {};
for (const b of brandData) brandIds[b.slug] = b.id;
console.log(`  ✓ ${brandData.length} brands`);

// ──────────────────────────────────────────────
// PRODUCTS
// ──────────────────────────────────────────────
const productDefs = [

  // ── SMARTPHONES ──────────────────────────────
  {
    name: "iPhone 16 Pro Max",
    slug: "iphone-16-pro-max",
    short_description: "The most powerful iPhone ever with A18 Pro chip and titanium design.",
    description: "The iPhone 16 Pro Max redefines what a smartphone can do. Featuring the groundbreaking A18 Pro chip, a stunning 6.9-inch Super Retina XDR display with ProMotion technology, and an advanced 48MP camera system with 5x optical zoom. Built with aerospace-grade titanium and available in four premium finishes. With up to 33 hours of video playback battery life and USB 3 speeds, this is the ultimate iPhone.",
    price: 1199.00, sale_price: null, sku: "APL-IP16PM-256", stock: 45,
    category: "smartphones", brand: "apple",
    thumbnail_url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80","https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80","https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&q=80"],
    specifications: { "Display": "6.9\" Super Retina XDR OLED", "Chip": "A18 Pro", "Camera": "48MP + 12MP Ultra Wide + 12MP 5x Telephoto", "Battery": "4685 mAh", "Storage": "256GB / 512GB / 1TB", "OS": "iOS 18", "5G": "Yes", "Weight": "227g" },
    features: ["A18 Pro chip with 6-core GPU", "48MP Fusion camera with 5x optical zoom", "4K 120fps ProRes video", "Titanium design", "Action Button", "USB 3 speeds", "Emergency SOS via satellite", "33 hrs video playback"],
    tags: ["iphone","apple","5g","flagship","titanium"],
    status: "published", is_featured: true, is_trending: true, is_new_arrival: true, is_top_rated: true,
    average_rating: 4.9, review_count: 2847, sold_count: 5234,
    warranty: "1 Year Apple Warranty", shipping_info: "Free 2-day shipping",
  },
  {
    name: "Samsung Galaxy S25 Ultra",
    slug: "samsung-galaxy-s25-ultra",
    short_description: "Ultimate Android powerhouse with built-in S Pen and 200MP camera.",
    description: "The Samsung Galaxy S25 Ultra is the pinnacle of Android innovation. Powered by Snapdragon 8 Elite, it features a breathtaking 6.9-inch Dynamic AMOLED 2X display with 2600 nits peak brightness. The built-in S Pen lets you write, sketch, and create with precision. The 200MP quad-camera system captures stunning detail in any light, while the 5000mAh battery keeps you going all day and night.",
    price: 1299.00, sale_price: 1099.00, sku: "SAM-S25U-256", stock: 38,
    category: "smartphones", brand: "samsung",
    thumbnail_url: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&q=80","https://images.unsplash.com/photo-1565849904461-4b81927e9e22?w=800&q=80","https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&q=80"],
    specifications: { "Display": "6.9\" Dynamic AMOLED 2X 120Hz", "Chip": "Snapdragon 8 Elite", "Camera": "200MP + 50MP + 10MP + 12MP", "Battery": "5000 mAh", "Storage": "256GB / 512GB / 1TB", "RAM": "12GB", "OS": "Android 15 / One UI 7", "S Pen": "Built-in" },
    features: ["200MP quad camera system", "Built-in S Pen", "Snapdragon 8 Elite processor", "45W fast charging", "Titanium frame", "IP68 water resistance", "7 years of OS updates", "Galaxy AI features"],
    tags: ["samsung","android","s-pen","flagship","5g"],
    status: "published", is_featured: true, is_trending: true, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.7, review_count: 1923, sold_count: 3841,
    warranty: "1 Year Samsung Warranty", shipping_info: "Free 2-day shipping",
  },
  {
    name: "Google Pixel 9 Pro",
    slug: "google-pixel-9-pro",
    short_description: "The smartest Android phone with Google AI built right in.",
    description: "The Google Pixel 9 Pro brings the full power of Google AI to your pocket. Powered by the Tensor G4 chip, it features Magic Eraser, Photo Unblur, and the new Add Me feature for perfect group shots. The 50MP camera system with telephoto delivers pro-quality photos. Seven years of OS, security, and Pixel Drop updates ensure your phone stays fresh for years to come.",
    price: 999.00, sale_price: 899.00, sku: "GOO-PX9P-128", stock: 29,
    category: "smartphones", brand: "google",
    thumbnail_url: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&q=80","https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=800&q=80"],
    specifications: { "Display": "6.3\" LTPO OLED 120Hz", "Chip": "Google Tensor G4", "Camera": "50MP + 48MP Ultra Wide + 48MP 5x Telephoto", "Battery": "4700 mAh", "Storage": "128GB / 256GB / 1TB", "OS": "Android 15", "IP Rating": "IP68" },
    features: ["Google AI built-in", "Magic Eraser & Photo Unblur", "Best-in-class computational photography", "Tensor G4 chip", "7 years of updates", "Temperature sensor", "30W wired charging", "Add Me group photo feature"],
    tags: ["google","pixel","ai","android","camera"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.6, review_count: 876, sold_count: 1542,
    warranty: "1 Year Google Warranty", shipping_info: "Free shipping",
  },

  // ── LAPTOPS ──────────────────────────────────
  {
    name: "MacBook Pro 14\" M4 Pro",
    slug: "macbook-pro-14-m4-pro",
    short_description: "Supercharged by M4 Pro. The world's best pro laptop just got better.",
    description: "MacBook Pro now features M4 Pro, the most powerful chip Apple has ever made for a pro laptop. Up to 24-core CPU, 40-core GPU and up to 64GB unified memory for extreme performance. The Liquid Retina XDR display with 1000 nits sustained brightness is stunning for creative work. With up to 24 hours of battery life, this is the ultimate professional laptop.",
    price: 1999.00, sale_price: null, sku: "APL-MBP14-M4P", stock: 22,
    category: "laptops", brand: "apple",
    thumbnail_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80","https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80","https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80"],
    specifications: { "Display": "14.2\" Liquid Retina XDR", "Chip": "Apple M4 Pro", "CPU": "14-core", "GPU": "20-core", "RAM": "24GB Unified Memory", "Storage": "512GB SSD", "Battery": "Up to 24 hours", "Ports": "3x Thunderbolt 4, HDMI, SD Card, MagSafe 3" },
    features: ["M4 Pro chip with 14-core CPU", "Liquid Retina XDR display", "ProRes video support", "Up to 24 hours battery", "MagSafe 3 charging", "HDMI 2.1 port", "1080p FaceTime HD camera", "Six-speaker sound system"],
    tags: ["macbook","apple","laptop","m4","pro"],
    status: "published", is_featured: true, is_trending: false, is_new_arrival: true, is_top_rated: true,
    average_rating: 4.9, review_count: 1456, sold_count: 2103,
    warranty: "1 Year Apple Warranty", shipping_info: "Free 2-day shipping",
  },
  {
    name: "Dell XPS 15 OLED",
    slug: "dell-xps-15-oled",
    short_description: "Stunning OLED display meets Intel Core Ultra power in an ultra-slim chassis.",
    description: "The Dell XPS 15 OLED is the perfect blend of stunning visuals and serious power. The 15.6-inch 3.5K OLED display delivers perfect blacks and vibrant colors with 100% DCI-P3 coverage. Powered by Intel Core Ultra 9 processor and NVIDIA GeForce RTX 4070, it handles creative workloads, gaming, and everything in between. The machined aluminum chassis is just 18mm thin.",
    price: 2299.00, sale_price: 1999.00, sku: "DEL-XPS15-OLED", stock: 15,
    category: "laptops", brand: "dell",
    thumbnail_url: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80","https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80"],
    specifications: { "Display": "15.6\" 3.5K OLED Touch 120Hz", "CPU": "Intel Core Ultra 9 185H", "GPU": "NVIDIA GeForce RTX 4070 8GB", "RAM": "32GB DDR5", "Storage": "1TB NVMe SSD", "Battery": "86Wh", "OS": "Windows 11 Pro", "Weight": "1.86 kg" },
    features: ["3.5K OLED InfinityEdge display", "Intel Core Ultra 9 processor", "RTX 4070 GPU", "Thunderbolt 4 ports", "Windows Hello fingerprint reader", "Per-key RGB keyboard", "Killer Wi-Fi 6E", "100% DCI-P3 color coverage"],
    tags: ["dell","xps","laptop","oled","rtx"],
    status: "published", is_featured: true, is_trending: false, is_new_arrival: false, is_top_rated: true,
    average_rating: 4.7, review_count: 634, sold_count: 891,
    warranty: "1 Year Dell Premium Support", shipping_info: "Free shipping",
  },
  {
    name: "Samsung Galaxy Book 4 Ultra",
    slug: "samsung-galaxy-book-4-ultra",
    short_description: "Powerhouse performance with Galaxy AI and a brilliant AMOLED display.",
    description: "The Samsung Galaxy Book 4 Ultra brings Galaxy AI to your laptop. Featuring a 16-inch 3K Dynamic AMOLED display with 120Hz refresh rate and 500 nits brightness. The Intel Core Ultra 9 processor with Arc GPU handles demanding tasks effortlessly. Seamlessly connect with your Galaxy phone for a true Galaxy ecosystem experience.",
    price: 2499.00, sale_price: 2199.00, sku: "SAM-GB4U-16", stock: 12,
    category: "laptops", brand: "samsung",
    thumbnail_url: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80","https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80"],
    specifications: { "Display": "16\" 3K Dynamic AMOLED 120Hz", "CPU": "Intel Core Ultra 9 185H", "GPU": "NVIDIA GeForce RTX 4070 8GB", "RAM": "32GB LPDDR5X", "Storage": "1TB NVMe SSD", "Battery": "76Wh 65W charging", "OS": "Windows 11 Home", "Galaxy AI": "Yes" },
    features: ["Galaxy AI integration", "3K Dynamic AMOLED display", "Galaxy phone sync", "Thunderbolt 4 x2", "65W fast charging", "Wi-Fi 6E", "Windows Hello face recognition", "AKG quad speakers"],
    tags: ["samsung","laptop","galaxy","ai","amoled"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.5, review_count: 289, sold_count: 413,
    warranty: "1 Year Samsung Warranty", shipping_info: "Free shipping",
  },

  // ── AUDIO ────────────────────────────────────
  {
    name: "AirPods Pro (3rd Generation)",
    slug: "airpods-pro-3rd-gen",
    short_description: "Personalized Spatial Audio. 2x more Active Noise Cancellation.",
    description: "AirPods Pro 3rd generation delivers an extraordinary listening experience. With H2 chip, 2x stronger Active Noise Cancellation eliminates unwanted noise. Transparency mode lets you hear the world around you at the perfect volume. Adaptive Audio automatically adjusts to your environment. Up to 6 hours of listening time and 30 hours total with the case.",
    price: 249.00, sale_price: null, sku: "APL-APP3-WHT", stock: 87,
    category: "audio", brand: "apple",
    thumbnail_url: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=800&q=80","https://images.unsplash.com/photo-1590658268037-41b0f46f1d46?w=800&q=80"],
    specifications: { "Chip": "H2", "ANC": "2x stronger Active Noise Cancellation", "Battery": "6 hrs (30 hrs with case)", "Charging": "MagSafe / USB-C / Wireless", "Resistance": "IP54", "Connectivity": "Bluetooth 5.3" },
    features: ["2x Active Noise Cancellation", "Adaptive Audio", "Personalized Spatial Audio", "Conversation Awareness", "Hearing health features", "Find My support", "Siri integration", "USB-C charging case"],
    tags: ["airpods","apple","earbuds","anc","wireless"],
    status: "published", is_featured: true, is_trending: true, is_new_arrival: true, is_top_rated: true,
    average_rating: 4.8, review_count: 3241, sold_count: 7823,
    warranty: "1 Year Apple Warranty", shipping_info: "Free 2-day shipping",
  },
  {
    name: "Sony WH-1000XM6",
    slug: "sony-wh-1000xm6",
    short_description: "Industry-leading noise cancelling headphones with 40-hour battery.",
    description: "Sony's flagship noise-cancelling headphones reach new heights with the WH-1000XM6. Powered by the QN3 HD processor, the noise cancellation is simply unmatched. The Dual Noise Sensor technology uses two microphones on each ear cup to capture and cancel more ambient noise than ever before. Crystal clear calls with 4 beamforming microphones and wind noise reduction. 40 hours of battery life with quick charging.",
    price: 399.00, sale_price: 329.00, sku: "SON-WH1000XM6-BLK", stock: 54,
    category: "audio", brand: "sony",
    thumbnail_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80","https://images.unsplash.com/photo-1545127398-14699872a92d?w=800&q=80","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80"],
    specifications: { "Driver": "40mm Dynamic Driver X", "Frequency": "4–40,000 Hz", "Battery": "40 hours (ANC on)", "Charging": "USB-C, 3 min = 3 hrs", "Weight": "250g", "Bluetooth": "5.3 Multipoint" },
    features: ["Industry-leading ANC with QN3 HD chip", "40-hour battery life", "Quick Charge (3 min = 3 hrs)", "Multipoint connection (2 devices)", "Speak-to-Chat technology", "Wearing detection", "LDAC Hi-Res Wireless", "Foldable compact design"],
    tags: ["sony","headphones","anc","wireless","hi-res"],
    status: "published", is_featured: true, is_trending: false, is_new_arrival: true, is_top_rated: true,
    average_rating: 4.9, review_count: 4102, sold_count: 9241,
    warranty: "1 Year Sony Warranty", shipping_info: "Free shipping",
  },
  {
    name: "Bose QuietComfort Ultra Headphones",
    slug: "bose-quietcomfort-ultra-headphones",
    short_description: "Bose's best immersive audio experience with CustomTune sound.",
    description: "Bose QuietComfort Ultra Headphones deliver the best Bose noise cancellation ever with personalized sound via CustomTune technology. The innovative Immersive Audio mode creates a spatial audio effect for music and movies. With 24 hours of battery and a plush headband, these are designed for all-day comfort.",
    price: 429.00, sale_price: 349.00, sku: "BOS-QCUL-BLK", stock: 41,
    category: "audio", brand: "bose",
    thumbnail_url: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"],
    specifications: { "ANC": "World-class quiet mode", "Battery": "24 hours", "Charging": "USB-C, 15 min = 3 hrs", "Weight": "254g", "Bluetooth": "5.3", "Immersive Audio": "Yes" },
    features: ["Bose best-ever noise cancellation", "CustomTune personalized sound", "Immersive Audio spatial mode", "24-hour battery life", "Quick Charge technology", "Adjustable EQ via app", "Multipoint Bluetooth", "Premium leather & aluminum"],
    tags: ["bose","headphones","anc","quietcomfort","wireless"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: false, is_top_rated: true,
    average_rating: 4.7, review_count: 2187, sold_count: 4532,
    warranty: "1 Year Bose Warranty", shipping_info: "Free shipping",
  },
  {
    name: "Sony WF-1000XM6 Earbuds",
    slug: "sony-wf-1000xm6-earbuds",
    short_description: "Smallest, lightest Sony earbuds with the best ANC in earbuds form.",
    description: "The Sony WF-1000XM6 are the smallest and lightest earbuds Sony has ever made with world-class noise cancellation. The new QN2e HD processor delivers industry-leading ANC in a compact form factor. 12 hours of listening per charge, 36 hours total with the wireless charging case.",
    price: 299.00, sale_price: 249.00, sku: "SON-WF1000XM6-BLK", stock: 63,
    category: "audio", brand: "sony",
    thumbnail_url: "https://images.unsplash.com/photo-1590658268037-41b0f46f1d46?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1590658268037-41b0f46f1d46?w=800&q=80","https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=800&q=80"],
    specifications: { "Driver": "10mm Dynamic Driver", "Battery": "12 hrs (36 hrs with case)", "Charging": "USB-C + Wireless", "Codec": "LDAC, AAC, SBC", "Resistance": "IPX4", "Bluetooth": "5.3", "Weight": "5.1g per earbud" },
    features: ["World-class ANC in earbuds form", "QN2e HD chip", "LDAC Hi-Res Audio", "Bone-conduction sensor for calls", "IPX4 water resistance", "Speak-to-Chat", "12 hrs battery", "Wireless charging case"],
    tags: ["sony","earbuds","anc","wireless","hi-res"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.6, review_count: 1089, sold_count: 2341,
    warranty: "1 Year Sony Warranty", shipping_info: "Free shipping",
  },
  {
    name: "Sony SRS-XB100 Bluetooth Speaker",
    slug: "sony-srs-xb100-bluetooth-speaker",
    short_description: "Compact 360° sound with Extra Bass and 16-hour battery.",
    description: "The Sony SRS-XB100 delivers surprisingly big sound from a tiny body. The 360-degree sound design ensures rich audio in every direction. X-Balanced Speaker Unit technology reduces distortion for cleaner bass at any volume. IP67 waterproof and dustproof — perfect for outdoor adventures. 16-hour battery life with fast USB-C charging.",
    price: 59.99, sale_price: 49.99, sku: "SON-SRSXB100-BLK", stock: 78,
    category: "audio", brand: "sony",
    thumbnail_url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80","https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80"],
    specifications: { "Driver": "46mm X-Balanced", "Battery": "16 hours", "Charging": "USB-C", "Water": "IP67", "Bluetooth": "5.2", "Weight": "230g" },
    features: ["360° omnidirectional sound", "X-Balanced Speaker Unit", "Extra Bass technology", "IP67 waterproof & dustproof", "16-hour battery", "Stereo pairing (x2)", "Compact & portable", "USB-C fast charging"],
    tags: ["sony","speaker","bluetooth","portable","waterproof"],
    status: "published", is_featured: false, is_trending: false, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.5, review_count: 3421, sold_count: 7832,
    warranty: "1 Year Sony Warranty", shipping_info: "Free shipping",
  },

  // ── WEARABLES ────────────────────────────────
  {
    name: "Apple Watch Ultra 3",
    slug: "apple-watch-ultra-3",
    short_description: "The most rugged, capable, powerful Apple Watch ever made.",
    description: "Apple Watch Ultra 3 is the ultimate sports and adventure watch. Built for extreme environments with a 49mm titanium case and a sapphire crystal display. The brightest Apple Watch display ever at 3000 nits. Precision dual-frequency GPS, up to 60 hours of battery life with low-power mode, and water resistance to 100 meters.",
    price: 799.00, sale_price: null, sku: "APL-AWU3-49", stock: 31,
    category: "wearables", brand: "apple",
    thumbnail_url: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80","https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"],
    specifications: { "Case": "49mm Titanium", "Display": "Sapphire Crystal LTPO OLED", "Battery": "Up to 60 hours (low power)", "GPS": "Dual-frequency L1+L5", "Water": "100m", "Chip": "S9 SiP", "Connectivity": "LTE, Bluetooth 5.3, Wi-Fi 6" },
    features: ["3000 nits always-on display", "Precision dual-frequency GPS", "100m water resistance", "60-hour battery life", "Action button", "Ultra wideband chip", "Emergency SOS via satellite", "Crash & Fall detection"],
    tags: ["apple","watch","ultra","sports","titanium"],
    status: "published", is_featured: true, is_trending: false, is_new_arrival: false, is_top_rated: true,
    average_rating: 4.8, review_count: 1823, sold_count: 3241,
    warranty: "1 Year Apple Warranty", shipping_info: "Free 2-day shipping",
  },
  {
    name: "Samsung Galaxy Watch 7",
    slug: "samsung-galaxy-watch-7",
    short_description: "Advanced health monitoring with BioActive sensor and Galaxy AI.",
    description: "Samsung Galaxy Watch 7 brings the most advanced health monitoring features yet. The BioActive sensor measures body composition, ECG, and blood oxygen. Galaxy AI analyzes your health trends and gives personalized insights. Available in 40mm and 44mm with sapphire crystal glass and 5ATM + IP68 water resistance.",
    price: 329.00, sale_price: 299.00, sku: "SAM-GW7-44", stock: 67,
    category: "wearables", brand: "samsung",
    thumbnail_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80","https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80"],
    specifications: { "Display": "44mm Super AMOLED Sapphire", "Chip": "Exynos W1000", "Battery": "Up to 40 hours", "Health": "BioActive Sensor, ECG, Body Composition", "Water": "5ATM + IP68", "OS": "Wear OS 5", "GPS": "Dual band" },
    features: ["BioActive sensor suite", "Galaxy AI health insights", "ECG & blood oxygen", "Body composition analysis", "40-hour battery", "Sapphire crystal display", "Sleep coaching", "Advanced workout tracking"],
    tags: ["samsung","galaxy","watch","health","smartwatch"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.5, review_count: 934, sold_count: 1876,
    warranty: "1 Year Samsung Warranty", shipping_info: "Free shipping",
  },

  // ── TABLETS ──────────────────────────────────
  {
    name: "iPad Pro 13\" M4",
    slug: "ipad-pro-13-m4",
    short_description: "Impossibly thin. Incredibly powerful. The best iPad ever made.",
    description: "The iPad Pro 13-inch with M4 chip is the thinnest Apple product ever at just 5.1mm. The Ultra Retina XDR OLED display delivers true blacks, exceptional brightness, and stunning color accuracy. M4 chip provides unprecedented performance for creative professionals. With Apple Pencil Pro and Magic Keyboard support, iPad Pro transforms into a true laptop replacement.",
    price: 1299.00, sale_price: null, sku: "APL-IPDP13-M4-256", stock: 27,
    category: "tablets", brand: "apple",
    thumbnail_url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80","https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?w=800&q=80"],
    specifications: { "Display": "13\" Ultra Retina XDR OLED", "Chip": "Apple M4", "Storage": "256GB / 512GB / 1TB / 2TB", "Camera": "12MP Wide + LiDAR Scanner", "Battery": "Up to 10 hours", "Thickness": "5.1mm", "Apple Pencil": "Pro (sold separately)" },
    features: ["World's thinnest display", "M4 chip breakthrough performance", "Ultra Retina XDR OLED", "Apple Pencil Pro support", "Magic Keyboard compatible", "USB-C Thunderbolt 4", "LiDAR Scanner", "5G capability"],
    tags: ["ipad","apple","tablet","m4","pro"],
    status: "published", is_featured: true, is_trending: false, is_new_arrival: true, is_top_rated: true,
    average_rating: 4.8, review_count: 1123, sold_count: 2043,
    warranty: "1 Year Apple Warranty", shipping_info: "Free 2-day shipping",
  },
  {
    name: "Samsung Galaxy Tab S10 Ultra",
    slug: "samsung-galaxy-tab-s10-ultra",
    short_description: "Massive 14.6\" Dynamic AMOLED display with included S Pen.",
    description: "The Samsung Galaxy Tab S10 Ultra features a massive 14.6-inch Dynamic AMOLED 2X display with 120Hz refresh rate — the largest Galaxy Tab ever. The included S Pen with AI-powered writing assistance makes note-taking and creativity effortless. Powered by Snapdragon 8 Gen 3 with 12GB RAM, it handles video editing, gaming, and multitasking with ease.",
    price: 1199.00, sale_price: 999.00, sku: "SAM-TS10U-256", stock: 19,
    category: "tablets", brand: "samsung",
    thumbnail_url: "https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?w=800&q=80","https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80"],
    specifications: { "Display": "14.6\" Dynamic AMOLED 2X 120Hz", "Chip": "Snapdragon 8 Gen 3", "RAM": "12GB", "Storage": "256GB / 512GB", "Camera": "13MP + 8MP (rear)", "Battery": "11200 mAh 45W", "S Pen": "Included" },
    features: ["14.6-inch Dynamic AMOLED display", "S Pen included", "Galaxy AI features", "Snapdragon 8 Gen 3", "45W fast charging", "DeX desktop mode", "Quad AKG speakers", "IP68 water resistance"],
    tags: ["samsung","tablet","galaxy","s-pen","amoled"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.6, review_count: 567, sold_count: 891,
    warranty: "1 Year Samsung Warranty", shipping_info: "Free shipping",
  },

  // ── ACCESSORIES ──────────────────────────────
  {
    name: "Anker 737 Power Bank (26,800mAh)",
    slug: "anker-737-power-bank-26k",
    short_description: "140W bi-directional charging in a compact, airline-approved power bank.",
    description: "The Anker 737 Power Bank delivers 140W of bi-directional charging power. With 26,800mAh capacity, it can charge a MacBook Pro from 0-100% or an iPhone 16 Pro Max over 5 times. The smart LCD display shows real-time battery percentage, input/output wattage. Two USB-C ports and one USB-A port allow charging three devices simultaneously.",
    price: 149.99, sale_price: 109.99, sku: "ANK-737-26K", stock: 112,
    category: "accessories", brand: "anker",
    thumbnail_url: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80","https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80"],
    specifications: { "Capacity": "26,800mAh", "Max Output": "140W", "Input": "140W USB-C", "Ports": "2x USB-C, 1x USB-A", "Display": "Smart LCD", "Weight": "658g", "Airline Approved": "Yes" },
    features: ["140W bi-directional charging", "26,800mAh capacity", "Smart LCD display", "3 simultaneous device charging", "Airline approved", "Trickle-charging mode", "Temperature control", "PowerIQ 4.0"],
    tags: ["anker","power-bank","charging","portable","usb-c"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: false, is_top_rated: true,
    average_rating: 4.8, review_count: 5671, sold_count: 12430,
    warranty: "18 Month Anker Warranty", shipping_info: "Free shipping",
  },
  {
    name: "Apple MagSafe Charger (2m)",
    slug: "apple-magsafe-charger-2m",
    short_description: "Official Apple MagSafe charger with 15W fast wireless charging.",
    description: "The official Apple MagSafe Charger uses magnets to perfectly align with iPhone 12 and later for faster wireless charging up to 15W. The braided 2-meter USB-C cable provides ample reach. Works with MagSafe cases and accessories for a seamless snap-on experience. Compatible with iPhone 12 through 16 series.",
    price: 49.00, sale_price: null, sku: "APL-MAGSAFE-2M", stock: 156,
    category: "accessories", brand: "apple",
    thumbnail_url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80"],
    specifications: { "Charging Speed": "Up to 15W", "Cable Length": "2 meters", "Connector": "USB-C", "Compatibility": "iPhone 12 and later", "MagSafe": "Yes", "Braided Cable": "Yes" },
    features: ["Magnetic perfect alignment", "15W fast charging", "2-meter braided cable", "USB-C connector", "Works with MagSafe cases", "Apple certified", "Fold-flat design", "LED-free clean design"],
    tags: ["apple","magsafe","charger","wireless","iphone"],
    status: "published", is_featured: false, is_trending: false, is_new_arrival: false, is_top_rated: true,
    average_rating: 4.5, review_count: 2341, sold_count: 8921,
    warranty: "1 Year Apple Warranty", shipping_info: "Free 2-day shipping",
  },
  {
    name: "Samsung 65W Super Fast Wall Charger",
    slug: "samsung-65w-super-fast-charger",
    short_description: "Official 65W tri-port GaN charger for phones, tablets, and laptops.",
    description: "The Samsung 65W Super Fast Charger supports Super Fast Charging 2.0 for Galaxy devices and USB PD 3.0 for laptops and MacBooks. Three ports let you charge your phone, tablet, and laptop simultaneously. The GaN technology makes it ultra-compact despite the high wattage.",
    price: 59.99, sale_price: 44.99, sku: "SAM-65W-3PORT", stock: 89,
    category: "accessories", brand: "samsung",
    thumbnail_url: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80"],
    specifications: { "Total Power": "65W", "Port 1": "45W USB-C", "Port 2": "20W USB-C", "Port 3": "15W USB-A", "Technology": "GaN", "Super Fast Charging": "2.0", "USB PD": "3.0" },
    features: ["65W total output", "Super Fast Charging 2.0", "GaN compact design", "3 simultaneous ports", "USB PD 3.0 for laptops", "Foldable prongs", "Universal voltage", "Samsung official"],
    tags: ["samsung","charger","usb-c","fast-charging","65w"],
    status: "published", is_featured: false, is_trending: false, is_new_arrival: true, is_top_rated: false,
    average_rating: 4.4, review_count: 1234, sold_count: 4521,
    warranty: "1 Year Samsung Warranty", shipping_info: "Free shipping",
  },
  {
    name: "Apple AirTag (4-Pack)",
    slug: "apple-airtag-4-pack",
    short_description: "Keep track of and find your items anywhere with the Find My network.",
    description: "AirTag is an easy way to keep track of your things. Attach one to your keys, slip another in your bag. Open the Find My app and find them on a map. Get notified when you leave an item behind. The network of hundreds of millions of Apple devices helps track it down — all anonymously and encrypted. Over one year of battery life with replaceable CR2032 batteries.",
    price: 99.00, sale_price: null, sku: "APL-AIRTAG-4PK", stock: 203,
    category: "accessories", brand: "apple",
    thumbnail_url: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80",
    images: ["https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80"],
    specifications: { "Pack": "4 AirTags", "Battery": "CR2032 (1+ year life)", "Connectivity": "Ultra Wideband + Bluetooth 5.0", "Water": "IP67", "App": "Find My on iPhone/iPad/Mac", "Sound": "Built-in speaker" },
    features: ["Precision Finding with Ultra Wideband", "Hundreds of millions of devices network", "Anonymous & encrypted tracking", "IP67 water resistance", "1+ year battery life", "Replaceable CR2032 battery", "Lost Mode alerts", "Works with Find My app"],
    tags: ["apple","airtag","tracking","find-my","accessories"],
    status: "published", is_featured: false, is_trending: true, is_new_arrival: false, is_top_rated: true,
    average_rating: 4.7, review_count: 8923, sold_count: 23410,
    warranty: "1 Year Apple Warranty", shipping_info: "Free 2-day shipping",
  },
];

console.log("\nInserting products...");
let ok = 0;
for (const p of productDefs) {
  const { error } = await supabase.from("products").upsert(
    {
      name: p.name,
      slug: p.slug,
      description: p.description,
      short_description: p.short_description,
      price: p.price,
      sale_price: p.sale_price,
      sku: p.sku,
      stock: p.stock,
      category_id: catIds[p.category],
      brand_id: brandIds[p.brand],
      thumbnail_url: p.thumbnail_url,
      images: p.images,
      specifications: p.specifications,
      features: p.features,
      tags: p.tags,
      status: p.status,
      is_featured: p.is_featured,
      is_trending: p.is_trending,
      is_new_arrival: p.is_new_arrival,
      is_top_rated: p.is_top_rated,
      average_rating: p.average_rating,
      review_count: p.review_count,
      sold_count: p.sold_count,
      warranty: p.warranty,
      shipping_info: p.shipping_info,
    },
    { onConflict: "slug" }
  );
  if (error) {
    console.error(`  ✗ ${p.name}:`, error.message);
  } else {
    ok++;
    console.log(`  ✓ [${ok}/${productDefs.length}] ${p.name}`);
  }
}

console.log(`
══════════════════════════════════════════
  ✓ Categories: ${categories.length}
  ✓ Brands:     ${brands.length}
  ✓ Products:   ${ok} / ${productDefs.length}
══════════════════════════════════════════

🎉 Done! Open http://localhost:3000
`);
