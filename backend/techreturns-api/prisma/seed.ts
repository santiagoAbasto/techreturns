import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // ─── Users ───────────────────────────────────────────────────────────────
  const adminPass = await bcrypt.hash('Admin123!', 10);
  const userPass = await bcrypt.hash('User123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@techreturns.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@techreturns.com',
      password: adminPass,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@techreturns.com' },
    update: {},
    create: {
      name: 'User',
      email: 'user@techreturns.com',
      password: userPass,
      role: 'USER',
    },
  });

  console.log('✅ Users seeded');

  // ─── Clean existing products (idempotent) ────────────────────────────────
  await prisma.productRelation.deleteMany();
  await prisma.productFeature.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();

  console.log('🗑️  Existing products cleared');

  // ─── Helper ──────────────────────────────────────────────────────────────
  const img = (id: string, isMain = false) => ({
    url: `https://images.unsplash.com/photo-${id}?w=800&q=80`,
    isMain,
  });

  // ─── Products ─────────────────────────────────────────────────────────────

  // ── LAPTOPS ──────────────────────────────────────────────────────────────
  const mbpM3 = await prisma.product.create({
    data: {
      title: 'MacBook Pro M3 14"',
      description:
        'Certified refurbished Apple MacBook Pro with the blazing-fast M3 chip. Grade A condition with battery cycles under 50. Perfect for professionals who need desktop-class performance on the go.',
      price: 1299,
      stock: 8,
      sku: 'MBP-M3-14-001',
      isActive: true,
      images: {
        create: [
          img('1517336714731-489689fd1ca8', true),
          img('1541807084-5c52b6b3adef'),
        ],
      },
      features: {
        create: [
          { text: 'Apple M3 chip, 8-core CPU' },
          { text: '14.2" Liquid Retina XDR display' },
          { text: '18GB unified memory' },
          { text: '512GB SSD storage' },
          { text: 'Certified refurbished, Grade A' },
          { text: 'Battery cycles < 50' },
        ],
      },
    },
  });

  const mbaM2 = await prisma.product.create({
    data: {
      title: 'MacBook Air M2 13"',
      description:
        'The impossibly thin MacBook Air with M2 chip. Fanless, silent performance for everyday computing. Refurbished to Apple standards.',
      price: 899,
      stock: 14,
      sku: 'MBA-M2-13-002',
      isActive: true,
      images: {
        create: [
          img('1611532736597-de2d4265fba3', true),
          img('1496181133206-80ce9b88a853'),
        ],
      },
      features: {
        create: [
          { text: 'Apple M2 chip' },
          { text: '13.6" Liquid Retina display' },
          { text: '8GB unified memory' },
          { text: '256GB SSD' },
          { text: 'Fanless design' },
          { text: 'MagSafe charging' },
        ],
      },
    },
  });

  const thinkpadX1 = await prisma.product.create({
    data: {
      title: 'ThinkPad X1 Carbon Gen 11',
      description:
        'Lenovo\'s legendary business ultrabook. Military-grade durability with a stunning 2.8K IPS display and all-day battery life. Fully tested and certified.',
      price: 979,
      stock: 6,
      sku: 'TPX1-G11-003',
      isActive: true,
      images: {
        create: [
          img('1588872657578-7efd1f1555ed', true),
          img('1525547719571-a2d4ac8945e2'),
        ],
      },
      features: {
        create: [
          { text: 'Intel Core i7-1365U' },
          { text: '14" IPS display 2.8K' },
          { text: '16GB LPDDR5' },
          { text: '512GB NVMe SSD' },
          { text: 'Mil-spec durability tested' },
          { text: 'Fingerprint reader + IR camera' },
        ],
      },
    },
  });

  const dellXPS15 = await prisma.product.create({
    data: {
      title: 'Dell XPS 15',
      description:
        'The pinnacle of Dell engineering — a 15" powerhouse with a jaw-dropping OLED display and discrete NVIDIA graphics. Ideal for creators and power users.',
      price: 1149,
      stock: 5,
      sku: 'DXPS-15-004',
      isActive: true,
      images: {
        create: [
          img('1593642632559-0c6d3fc62b89', true),
          img('1527864550417-7fd91fc51a46'),
        ],
      },
      features: {
        create: [
          { text: 'Intel Core i7-12700H' },
          { text: '15.6" OLED 3.5K display' },
          { text: '32GB DDR5 RAM' },
          { text: '1TB SSD' },
          { text: 'NVIDIA RTX 3050 Ti' },
          { text: 'Thunderbolt 4 ports' },
        ],
      },
    },
  });

  const hpSpectre = await prisma.product.create({
    data: {
      title: 'HP Spectre x360 14',
      description:
        'A premium 2-in-1 convertible with an OLED touch display and HP Sure View privacy screen. Use it as a laptop or fold it into tablet mode.',
      price: 849,
      stock: 9,
      sku: 'HPS-X360-005',
      isActive: true,
      images: {
        create: [
          img('1544731612-de7f96afe55f', true),
          img('1496181133206-80ce9b88a853'),
        ],
      },
      features: {
        create: [
          { text: 'Intel Core i7-1255U' },
          { text: '14" 2.8K OLED touch' },
          { text: '16GB LPDDR4X' },
          { text: '512GB SSD' },
          { text: '360° hinge convertible' },
          { text: 'HP Sure View privacy screen' },
        ],
      },
    },
  });

  const lenovoYoga = await prisma.product.create({
    data: {
      title: 'Lenovo Yoga 9i Gen 8',
      description:
        'Bowers & Wilkins speaker system meets premium OLED in Lenovo\'s flagship convertible. A sensory treat for the audiophile on the move.',
      price: 799,
      stock: 11,
      sku: 'LYG-9I-006',
      isActive: true,
      images: {
        create: [img('1544731612-de7f96afe55f', true)],
      },
      features: {
        create: [
          { text: 'Intel Core i7-1360P' },
          { text: '14" 2.8K OLED touch' },
          { text: '16GB LPDDR5X' },
          { text: '512GB SSD' },
          { text: '4-speaker Bowers & Wilkins audio' },
          { text: 'Built-in stylus garage' },
        ],
      },
    },
  });

  // ── PHONES ────────────────────────────────────────────────────────────────
  const iphone15Pro = await prisma.product.create({
    data: {
      title: 'iPhone 15 Pro 256GB',
      description:
        'Titanium design, A17 Pro chip, and a 48MP camera system. Refurbished to like-new condition with battery health above 90%.',
      price: 899,
      stock: 20,
      sku: 'IP15P-256-007',
      isActive: true,
      images: {
        create: [
          img('1510557880182-3d4d3cba35a5', true),
          img('1592750475338-74b7b21085ab'),
        ],
      },
      features: {
        create: [
          { text: 'Apple A17 Pro chip' },
          { text: '6.1" Super Retina XDR display' },
          { text: '48MP main camera system' },
          { text: 'Titanium design' },
          { text: 'USB-C with USB 3' },
          { text: 'Battery health > 90%' },
        ],
      },
    },
  });

  const iphone14 = await prisma.product.create({
    data: {
      title: 'iPhone 14 128GB',
      description:
        'The reliable iPhone 14 with A15 Bionic, Emergency SOS via satellite, and Crash Detection. Excellent value in refurbished condition.',
      price: 649,
      stock: 18,
      sku: 'IP14-128-008',
      isActive: true,
      images: {
        create: [img('1601784551446-20c9e07cdbdb', true)],
      },
      features: {
        create: [
          { text: 'Apple A15 Bionic chip' },
          { text: '6.1" Super Retina XDR' },
          { text: '12MP Dual camera' },
          { text: 'Emergency SOS via satellite' },
          { text: 'Crash Detection' },
          { text: 'Face ID' },
        ],
      },
    },
  });

  const samsungS24Ultra = await prisma.product.create({
    data: {
      title: 'Samsung Galaxy S24 Ultra',
      description:
        'The ultimate Android flagship with a 200MP camera, built-in S Pen, and Snapdragon 8 Gen 3. Titanium frame, AI-powered features.',
      price: 979,
      stock: 12,
      sku: 'SGS24U-009',
      isActive: true,
      images: {
        create: [img('1610945264803-c22b62d2a7b3', true)],
      },
      features: {
        create: [
          { text: 'Snapdragon 8 Gen 3' },
          { text: '6.8" Dynamic AMOLED 2X' },
          { text: '200MP main camera' },
          { text: 'Built-in S Pen' },
          { text: '5000mAh battery' },
          { text: 'Titanium frame' },
        ],
      },
    },
  });

  const pixel8Pro = await prisma.product.create({
    data: {
      title: 'Google Pixel 8 Pro',
      description:
        'Google\'s purest Android experience with 7 years of OS updates, Tensor G3 AI chip, and a triple camera system with Zoom Enhance.',
      price: 699,
      stock: 15,
      sku: 'GP8P-010',
      isActive: true,
      images: {
        create: [img('1598327105666-5b89351aff97', true)],
      },
      features: {
        create: [
          { text: 'Google Tensor G3 chip' },
          { text: '6.7" LTPO OLED display' },
          { text: '50MP triple camera' },
          { text: '7 years of OS updates' },
          { text: 'Zoom Enhance AI' },
          { text: 'Temperature sensor' },
        ],
      },
    },
  });

  const oneplus12 = await prisma.product.create({
    data: {
      title: 'OnePlus 12 256GB',
      description:
        'Flagship performance at a mid-range price. Hasselblad-tuned cameras, 100W fast charging, and a buttery-smooth LTPO AMOLED display.',
      price: 549,
      stock: 10,
      sku: 'OP12-256-011',
      isActive: true,
      images: {
        create: [img('1585060544812-6b45742d762f', true)],
      },
      features: {
        create: [
          { text: 'Snapdragon 8 Gen 3' },
          { text: '6.82" LTPO AMOLED' },
          { text: '50MP Hasselblad camera' },
          { text: '100W SuperVOOC charging' },
          { text: '5400mAh battery' },
          { text: 'Alert Slider' },
        ],
      },
    },
  });

  // ── TABLETS ───────────────────────────────────────────────────────────────
  const ipadProM4 = await prisma.product.create({
    data: {
      title: 'iPad Pro M4 11"',
      description:
        'The thinnest Apple product ever. M4 chip, Ultra Retina XDR display, and Thunderbolt 4 make this the most capable iPad to date.',
      price: 899,
      stock: 7,
      sku: 'IPP-M4-11-012',
      isActive: true,
      images: {
        create: [
          img('1544244015-0df4b3ffc6b0', true),
          img('1623126908029-58cb08a2b272'),
        ],
      },
      features: {
        create: [
          { text: 'Apple M4 chip' },
          { text: '11" Ultra Retina XDR' },
          { text: '8GB RAM, 256GB storage' },
          { text: 'Apple Pencil Pro compatible' },
          { text: 'Thunderbolt 4 / USB 4' },
          { text: 'Cellular ready' },
        ],
      },
    },
  });

  const ipadAirM2 = await prisma.product.create({
    data: {
      title: 'iPad Air M2',
      description:
        'The perfect balance of power and portability. M2 chip, Liquid Retina display, and 5G capability in a sleek, affordable package.',
      price: 649,
      stock: 11,
      sku: 'IPA-M2-013',
      isActive: true,
      images: {
        create: [img('1561154464-82e9adf32764', true)],
      },
      features: {
        create: [
          { text: 'Apple M2 chip' },
          { text: '11" Liquid Retina display' },
          { text: '8GB RAM, 128GB storage' },
          { text: '5G capable' },
          { text: 'USB-C charging' },
          { text: 'Touch ID' },
        ],
      },
    },
  });

  const galaxyTabS9Ultra = await prisma.product.create({
    data: {
      title: 'Samsung Galaxy Tab S9 Ultra',
      description:
        'The ultimate Android tablet with a massive 14.6" AMOLED display, S Pen included, and DeX desktop mode for true productivity.',
      price: 799,
      stock: 6,
      sku: 'SGTS9U-014',
      isActive: true,
      images: {
        create: [img('1585060544812-6b45742d762f', true)],
      },
      features: {
        create: [
          { text: 'Snapdragon 8 Gen 2' },
          { text: '14.6" Dynamic AMOLED 2X' },
          { text: '12GB RAM, 256GB storage' },
          { text: 'S Pen included' },
          { text: 'IP68 water resistant' },
          { text: 'DeX desktop mode' },
        ],
      },
    },
  });

  const surfacePro11 = await prisma.product.create({
    data: {
      title: 'Microsoft Surface Pro 11',
      description:
        'The ultimate 2-in-1 Windows device. Snapdragon X Elite powers AI features, and the PixelSense Flow display adapts to your content.',
      price: 1049,
      stock: 4,
      sku: 'MSP11-015',
      isActive: true,
      images: {
        create: [img('1588872657578-7efd1f1555ed', true)],
      },
      features: {
        create: [
          { text: 'Snapdragon X Elite' },
          { text: '13" PixelSense Flow display' },
          { text: '16GB RAM, 256GB SSD' },
          { text: 'Detachable keyboard ready' },
          { text: 'Windows 11 Pro' },
          { text: 'Thunderbolt 4' },
        ],
      },
    },
  });

  // ── MONITORS ──────────────────────────────────────────────────────────────
  const lgUltraFine5K = await prisma.product.create({
    data: {
      title: 'LG UltraFine 5K 27"',
      description:
        'Designed for Mac. 5K resolution with P3 wide color and USB-C 96W charging means one cable does it all for your MacBook setup.',
      price: 649,
      stock: 9,
      sku: 'LGU5K-27-016',
      isActive: true,
      images: {
        create: [
          img('1527443224154-c4a3942d3acf', true),
          img('1547394765-185e1e68f34e'),
        ],
      },
      features: {
        create: [
          { text: '5120×2880 resolution' },
          { text: 'P3 wide color gamut' },
          { text: '500 nits brightness' },
          { text: 'USB-C 96W charging' },
          { text: 'Built-in speakers' },
          { text: 'Thunderbolt 3 connection' },
        ],
      },
    },
  });

  const dellUltraSharp32 = await prisma.product.create({
    data: {
      title: 'Dell UltraSharp 32 4K',
      description:
        'Factory color-calibrated 4K IPS panel with USB-C 90W and full ergonomic adjustability. The go-to monitor for design professionals.',
      price: 549,
      stock: 7,
      sku: 'DUS32-4K-017',
      isActive: true,
      images: {
        create: [
          img('1526374965328-7f61d4dc18c5', true),
          img('1547394765-185e1e68f34e'),
        ],
      },
      features: {
        create: [
          { text: '3840×2160 4K IPS' },
          { text: '60Hz refresh rate' },
          { text: 'USB-C 90W' },
          { text: 'Height/tilt/pivot adjustable' },
          { text: 'Factory color calibrated' },
          { text: 'HDR400 certified' },
        ],
      },
    },
  });

  const samsungOdysseyG7 = await prisma.product.create({
    data: {
      title: 'Samsung Odyssey G7 32"',
      description:
        'Built for competitive gaming — 240Hz, 1ms, and a 1000R curve that wraps around your field of vision for immersive gameplay.',
      price: 499,
      stock: 8,
      sku: 'SOG7-32-018',
      isActive: true,
      images: {
        create: [img('1547394765-185e1e68f34e', true)],
      },
      features: {
        create: [
          { text: '2560×1440 QHD' },
          { text: '240Hz refresh rate' },
          { text: '1ms response time' },
          { text: '1000R curve' },
          { text: 'G-Sync compatible' },
          { text: 'HDR600' },
        ],
      },
    },
  });

  const appleStudioDisplay = await prisma.product.create({
    data: {
      title: 'Apple Studio Display',
      description:
        'Apple\'s pro-grade 27" 5K display with a built-in 12MP Center Stage camera and studio-quality three-mic array. Works seamlessly with Mac.',
      price: 1199,
      stock: 3,
      sku: 'ASD-27-019',
      isActive: true,
      images: {
        create: [img('1527443224154-c4a3942d3acf', true)],
      },
      features: {
        create: [
          { text: '27" 5K Retina display' },
          { text: '600 nits brightness' },
          { text: 'True Tone technology' },
          { text: '12MP Center Stage camera' },
          { text: 'Studio-quality 3-mic array' },
          { text: 'USB-C 96W' },
        ],
      },
    },
  });

  const benqPD3225U = await prisma.product.create({
    data: {
      title: 'BenQ PD3225U 32"',
      description:
        'Designed for Mac and Windows professionals. 4K IPS with DCI-P3 95%, Thunderbolt 3 daisy-chaining, and the iconic Hot Key Puck controller.',
      price: 699,
      stock: 5,
      sku: 'BQP32-020',
      isActive: true,
      images: {
        create: [img('1526374965328-7f61d4dc18c5', true)],
      },
      features: {
        create: [
          { text: '3840×2160 4K IPS' },
          { text: 'DCI-P3 95% color' },
          { text: 'USB-C 65W' },
          { text: 'Thunderbolt 3 daisy-chain' },
          { text: 'Height adjustable stand' },
          { text: 'Hot Key Puck G2 controller' },
        ],
      },
    },
  });

  // ── AUDIO ─────────────────────────────────────────────────────────────────
  const airpodsPro2 = await prisma.product.create({
    data: {
      title: 'AirPods Pro 2nd Gen',
      description:
        'The best wireless earbuds Apple has made. Adaptive Transparency, Personalized Spatial Audio, and 30 hours of total battery life.',
      price: 189,
      stock: 25,
      sku: 'APP2-001-021',
      isActive: true,
      images: {
        create: [
          img('1585386959984-a4155224a1ad', true),
          img('1572569511254-d8f925fe2cbb'),
        ],
      },
      features: {
        create: [
          { text: 'Active Noise Cancellation' },
          { text: 'Adaptive Transparency' },
          { text: 'Personalized Spatial Audio' },
          { text: '30hr total battery life' },
          { text: 'MagSafe charging case' },
          { text: 'IP54 dust/water resistant' },
        ],
      },
    },
  });

  const sonyWH1000XM5 = await prisma.product.create({
    data: {
      title: 'Sony WH-1000XM5',
      description:
        'Industry-leading noise cancellation meets 30-hour battery in Sony\'s flagship over-ear headphones. LDAC for high-res wireless audio.',
      price: 249,
      stock: 14,
      sku: 'SWXM5-022',
      isActive: true,
      images: {
        create: [
          img('1505740420928-5e560c06d30e', true),
          img('1484704849700-f032a568e944'),
        ],
      },
      features: {
        create: [
          { text: 'Industry-leading ANC' },
          { text: '30hr battery' },
          { text: 'Multipoint connection' },
          { text: 'LDAC codec' },
          { text: 'V1 processor' },
          { text: 'Speak-to-Chat feature' },
        ],
      },
    },
  });

  const boseQC45 = await prisma.product.create({
    data: {
      title: 'Bose QuietComfort 45',
      description:
        'Legendary Bose comfort with Quiet ANC mode and Aware passthrough. USB-C charging and 24-hour battery for all-day listening.',
      price: 219,
      stock: 10,
      sku: 'BQC45-023',
      isActive: true,
      images: {
        create: [img('1484704849700-f032a568e944', true)],
      },
      features: {
        create: [
          { text: 'Quiet mode ANC' },
          { text: 'Aware mode passthrough' },
          { text: '24hr battery' },
          { text: 'USB-C charging' },
          { text: 'Comfortable ear cushions' },
          { text: 'Google Assistant / Alexa' },
        ],
      },
    },
  });

  const airpodsMax = await prisma.product.create({
    data: {
      title: 'Apple AirPods Max',
      description:
        'Premium over-ear headphones from Apple with dual H1 chips, Adaptive EQ, and Personalized Spatial Audio. Aluminum ear cups for a luxury feel.',
      price: 399,
      stock: 6,
      sku: 'APMAX-024',
      isActive: true,
      images: {
        create: [img('1613040809024-b4ef7ba99bc3', true)],
      },
      features: {
        create: [
          { text: 'Apple H1 chip (x2)' },
          { text: 'High-fidelity audio' },
          { text: 'Adaptive EQ' },
          { text: 'Personalized Spatial Audio' },
          { text: '20hr battery' },
          { text: 'Aluminum ear cups' },
        ],
      },
    },
  });

  const jabraEvolve285 = await prisma.product.create({
    data: {
      title: 'Jabra Evolve2 85',
      description:
        'Enterprise-grade wireless headset UC certified for professional calls. 10-mic noise isolation and 36-hour battery for full workdays.',
      price: 279,
      stock: 8,
      sku: 'JE285-025',
      isActive: true,
      images: {
        create: [img('1505740420928-5e560c06d30e', true)],
      },
      features: {
        create: [
          { text: 'Professional UC certified' },
          { text: '36hr battery' },
          { text: '10-mic noise isolation' },
          { text: 'ANC + passive noise' },
          { text: 'Speak through mode' },
          { text: 'Wireless charging' },
        ],
      },
    },
  });

  // ── ACCESSORIES ───────────────────────────────────────────────────────────
  const mxMaster3S = await prisma.product.create({
    data: {
      title: 'Logitech MX Master 3S',
      description:
        'The gold standard of productivity mice. Mag-Speed electromagnetic scroll wheel, quiet clicks, and seamless multi-device switching.',
      price: 89,
      stock: 30,
      sku: 'LMX3S-026',
      isActive: true,
      images: {
        create: [img('1527864550417-7fd91fc51a46', true)],
      },
      features: {
        create: [
          { text: 'Mag-Speed scroll wheel' },
          { text: '8000 DPI precision' },
          { text: 'Multi-device (3 devices)' },
          { text: 'USB-C charging' },
          { text: '70-day battery' },
          { text: 'Quiet click buttons' },
        ],
      },
    },
  });

  const magicKeyboard = await prisma.product.create({
    data: {
      title: 'Apple Magic Keyboard w/ Touch ID',
      description:
        'Apple\'s wireless keyboard with Touch ID fingerprint authentication. Low-profile keys and 30-day battery. Works exclusively with M-chip Macs.',
      price: 99,
      stock: 22,
      sku: 'AMK-TID-027',
      isActive: true,
      images: {
        create: [img('1587829741301-dc798b83add3', true)],
      },
      features: {
        create: [
          { text: 'Touch ID fingerprint' },
          { text: 'Wireless Bluetooth' },
          { text: '30-day battery' },
          { text: 'Low-profile keys' },
          { text: 'USB-C cable included' },
          { text: 'Works with M-chip Macs' },
        ],
      },
    },
  });

  const ankerCharger = await prisma.product.create({
    data: {
      title: 'Anker 736 GaNPrime 100W Charger',
      description:
        'Charge a laptop, phone, and tablet simultaneously from one compact GaN III charger. ActiveShield monitors temperature 3 million times per day.',
      price: 59,
      stock: 40,
      sku: 'ANK736-028',
      isActive: true,
      images: {
        create: [img('1587825140708-dfaf72ae4b04', true)],
      },
      features: {
        create: [
          { text: '3 ports (2 USB-C + 1 USB-A)' },
          { text: '100W total output' },
          { text: 'GaN III technology' },
          { text: 'ActiveShield safety' },
          { text: 'Slim travel design' },
          { text: 'Universal voltage' },
        ],
      },
    },
  });

  const magsafeCharger = await prisma.product.create({
    data: {
      title: 'Apple MagSafe Charger',
      description:
        'Official Apple MagSafe charger for iPhone 12 and later. Magnetic alignment snaps perfectly every time for 15W fast wireless charging.',
      price: 39,
      stock: 50,
      sku: 'AMGSF-029',
      isActive: true,
      images: {
        create: [img('1587587291-ba3e5fcb0c06', true)],
      },
      features: {
        create: [
          { text: '15W MagSafe wireless' },
          { text: 'Magnetic alignment' },
          { text: 'Compatible iPhone 12+' },
          { text: 'USB-C cable' },
          { text: 'Official Apple product' },
          { text: 'Grade A condition' },
        ],
      },
    },
  });

  const wdMyPassport = await prisma.product.create({
    data: {
      title: 'WD My Passport 2TB',
      description:
        'Pocket-sized 2TB portable drive with hardware encryption and password protection. USB-C 3.0 for fast transfers on Mac and PC.',
      price: 79,
      stock: 18,
      sku: 'WDMP-2T-030',
      isActive: true,
      images: {
        create: [img('1531492746076-161ca9bcad58', true)],
      },
      features: {
        create: [
          { text: '2TB portable storage' },
          { text: 'USB-C 3.0' },
          { text: '256-bit AES encryption' },
          { text: 'Password protection' },
          { text: 'Compatible Mac & PC' },
          { text: '3-year warranty' },
        ],
      },
    },
  });

  console.log('✅ 30 products seeded');

  // ─── Product Relations ────────────────────────────────────────────────────
  await prisma.productRelation.createMany({
    data: [
      // MacBook Pro & MacBook Air — similar laptops
      { productId: mbpM3.id, relatedId: mbaM2.id, type: 'SIMILAR' },
      { productId: mbaM2.id, relatedId: mbpM3.id, type: 'SIMILAR' },

      // iPhone 15 Pro frequently bought with AirPods Pro 2
      { productId: iphone15Pro.id, relatedId: airpodsPro2.id, type: 'FREQUENTLY_BOUGHT' },
      { productId: iphone15Pro.id, relatedId: magsafeCharger.id, type: 'FREQUENTLY_BOUGHT' },

      // MacBook Pro frequently bought with LG UltraFine (Mac monitor)
      { productId: mbpM3.id, relatedId: lgUltraFine5K.id, type: 'FREQUENTLY_BOUGHT' },

      // MacBook Pro accessory — Magic Keyboard
      { productId: mbpM3.id, relatedId: magicKeyboard.id, type: 'ACCESSORY' },
      { productId: mbaM2.id, relatedId: magicKeyboard.id, type: 'ACCESSORY' },

      // iPad Pro frequently bought with Apple Pencil-compatible accessories
      { productId: ipadProM4.id, relatedId: ankerCharger.id, type: 'ACCESSORY' },

      // Samsung S24 Ultra similar to Google Pixel 8 Pro
      { productId: samsungS24Ultra.id, relatedId: pixel8Pro.id, type: 'SIMILAR' },
      { productId: pixel8Pro.id, relatedId: samsungS24Ultra.id, type: 'SIMILAR' },

      // Sony headphones similar to Bose QC45
      { productId: sonyWH1000XM5.id, relatedId: boseQC45.id, type: 'SIMILAR' },
      { productId: boseQC45.id, relatedId: sonyWH1000XM5.id, type: 'SIMILAR' },

      // AirPods Max similar to AirPods Pro 2
      { productId: airpodsMax.id, relatedId: airpodsPro2.id, type: 'SIMILAR' },

      // Dell XPS 15 frequently bought with Dell UltraSharp monitor
      { productId: dellXPS15.id, relatedId: dellUltraSharp32.id, type: 'FREQUENTLY_BOUGHT' },

      // WD Passport as accessory for laptops
      { productId: mbpM3.id, relatedId: wdMyPassport.id, type: 'ACCESSORY' },
      { productId: thinkpadX1.id, relatedId: wdMyPassport.id, type: 'ACCESSORY' },

      // MX Master 3S as accessory for desktop setups
      { productId: lgUltraFine5K.id, relatedId: mxMaster3S.id, type: 'ACCESSORY' },
      { productId: appleStudioDisplay.id, relatedId: mxMaster3S.id, type: 'ACCESSORY' },
      { productId: appleStudioDisplay.id, relatedId: magicKeyboard.id, type: 'ACCESSORY' },

      // iPad Air similar to iPad Pro
      { productId: ipadAirM2.id, relatedId: ipadProM4.id, type: 'SIMILAR' },
      { productId: ipadProM4.id, relatedId: ipadAirM2.id, type: 'SIMILAR' },
    ],
  });

  console.log('✅ Product relations seeded');
  console.log('🎉 Seed complete — TechReturns is ready!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
