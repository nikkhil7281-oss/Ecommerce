import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Cart from './models/Cart.js';
import Order from './models/Order.js';
import Product from './models/Product.js';
import User from './models/User.js';

export const SEED_PRODUCTS = [
  {
    name: 'Aether Studio ANC Headphones',
    slug: 'aether-studio-anc-headphones',
    brand: 'Aether Audio',
    category: 'Electronics',
    price: 19999,
    originalPrice: 24999,
    image: '/images/products/aether-studio-anc-headphones.svg',
    countInStock: 18,
    featured: true,
    description:
      'Precision-tuned 40mm planar drivers paired with adaptive hybrid active noise cancellation, 45-hour battery life, and memory-foam lambskin ear cushions for all-day studio clarity.',
    specs: [
      { label: 'Driver Size', value: '40mm Dynamic Planar' },
      { label: 'Battery Life', value: '45 hrs (ANC on)' },
      { label: 'Connectivity', value: 'Bluetooth 5.4 / USB-C Lossless' },
      { label: 'Weight', value: '254 g' }
    ]
  },
  {
    name: 'Keychron K2 Mechanical Keyboard',
    slug: 'keychron-k2-mechanical-keyboard',
    brand: 'Keycraft',
    category: 'Electronics',
    price: 8999,
    originalPrice: 10999,
    image: '/images/products/keychron-k2-mechanical-keyboard.svg',
    countInStock: 24,
    featured: true,
    description:
      'Compact 75% hot-swappable aluminum mechanical keyboard featuring tactile brown switches, double-shot PBT keycaps, and multi-host wireless pairing across Mac, Windows, and Linux.',
    specs: [
      { label: 'Layout', value: '75% Compact (84 Keys)' },
      { label: 'Switches', value: 'Hot-Swappable Tactile' },
      { label: 'Frame', value: 'CNC Anodized Aluminum' },
      { label: 'Battery', value: '4000 mAh Rechargeable' }
    ]
  },
  {
    name: 'Lumina 4K USB-C Desk Monitor',
    slug: 'lumina-4k-usb-c-desk-monitor',
    brand: 'Lumina Display',
    category: 'Electronics',
    price: 34999,
    originalPrice: null,
    image: '/images/products/lumina-4k-usb-c-desk-monitor.svg',
    countInStock: 9,
    featured: true,
    description:
      '27-inch IPS Black 4K UHD panel with 98% DCI-P3 factory color calibration, single-cable 90W USB-C power delivery, and an ergonomic height-adjustable cast metal stand.',
    specs: [
      { label: 'Resolution', value: '3840 x 2160 (60Hz)' },
      { label: 'Color Gamut', value: '98% DCI-P3 / 100% sRGB' },
      { label: 'Power Delivery', value: '90W USB-C Upstream' },
      { label: 'Panel Type', value: '27" Matte IPS Black' }
    ]
  },
  {
    name: 'Merino Heavyweight Crewneck',
    slug: 'merino-heavyweight-crewneck',
    brand: 'Northloom',
    category: 'Apparel',
    price: 4999,
    originalPrice: 6499,
    image: '/images/products/merino-heavyweight-crewneck.svg',
    countInStock: 32,
    featured: true,
    description:
      'Breathable 360 GSM extra-fine Australian merino wool knit with articulated raglan shoulders, reinforced rib cuffs, and natural odor resistance for year-round layering.',
    specs: [
      { label: 'Material', value: '100% Extra-Fine Merino Wool' },
      { label: 'Fabric Weight', value: '360 GSM Mid-Heavy Knit' },
      { label: 'Fit', value: 'Relaxed Tailored' },
      { label: 'Care', value: 'Cold Gentle Wash / Flat Dry' }
    ]
  },
  {
    name: 'Selvedge Utility Chore Jacket',
    slug: 'selvedge-utility-chore-jacket',
    brand: 'atelier/work',
    category: 'Apparel',
    price: 8499,
    originalPrice: null,
    image: '/images/products/selvedge-utility-chore-jacket.svg',
    countInStock: 14,
    featured: false,
    description:
      '12oz organic Japanese cotton canvas chore coat finished with corozo nut buttons, triple-needle felled seams, and four deep utility patch pockets.',
    specs: [
      { label: 'Fabric', value: '12oz Organic Cotton Canvas' },
      { label: 'Hardware', value: 'Natural Corozo Nut Buttons' },
      { label: 'Pockets', value: '3 Exterior + 1 Interior' },
      { label: 'Origin', value: 'Woven in Okayama' }
    ]
  },
  {
    name: 'Technical Linen Overshirt',
    slug: 'technical-linen-overshirt',
    brand: 'Northloom',
    category: 'Apparel',
    price: 3999,
    originalPrice: 4999,
    image: '/images/products/technical-linen-overshirt.svg',
    countInStock: 20,
    featured: false,
    description:
      'Crisp Belgian flax linen blended with subtle stretch for wrinkle recovery, featuring concealed chest pockets and mother-of-pearl closures.',
    specs: [
      { label: 'Composition', value: '78% Linen, 20% Cotton, 2% Elastane' },
      { label: 'Collar', value: 'Structured Spread Collar' },
      { label: 'Fit', value: 'Regular Boxy Cut' },
      { label: 'Care', value: 'Machine Wash Cold' }
    ]
  },
  {
    name: 'Stagg Matte Pour-Over Kettle',
    slug: 'stagg-matte-pour-over-kettle',
    brand: 'Kanso Living',
    category: 'Home & Living',
    price: 11999,
    originalPrice: 13999,
    image: '/images/products/stagg-matte-pour-over-kettle.svg',
    countInStock: 16,
    featured: true,
    description:
      'Precision gooseneck electric kettle with degree-by-degree PID temperature control, integrated brew stopwatch, and a counterbalanced walnut-accented handle.',
    specs: [
      { label: 'Capacity', value: '0.9 Liters' },
      { label: 'Temp Range', value: '104°F – 212°F (PID Hold)' },
      { label: 'Body', value: '304 Stainless Steel Matte Finish' },
      { label: 'Heating', value: '1200W Quick-Heat Base' }
    ]
  },
  {
    name: 'Arc Stoneware Coffee Set',
    slug: 'arc-stoneware-coffee-set',
    brand: 'Kanso Living',
    category: 'Home & Living',
    price: 2799,
    originalPrice: null,
    image: '/images/products/arc-stoneware-coffee-set.svg',
    countInStock: 27,
    featured: false,
    description:
      'Wheel-thrown speckled stoneware carafe and two double-walled tasting tumblers glazed in satin mineral ash. Dishwasher and microwave safe.',
    specs: [
      { label: 'Includes', value: '1x 600ml Carafe + 2x 240ml Cups' },
      { label: 'Material', value: 'High-Fired Speckled Stoneware' },
      { label: 'Finish', value: 'Raw Unglazed Foot / Satin Rim' },
      { label: 'Safety', value: 'Lead-Free & Dishwasher Safe' }
    ]
  },
  {
    name: 'Nomad Waxed Canvas Backpack',
    slug: 'nomad-waxed-canvas-backpack',
    brand: 'Vanguard Carry',
    category: 'Accessories',
    price: 7499,
    originalPrice: 8999,
    image: '/images/products/nomad-waxed-canvas-backpack.svg',
    countInStock: 21,
    featured: true,
    description:
      'Weather-resistant 18oz waxed Martexin canvas daypack with a suspended 16-inch laptop sleeve, YKK AquaGuard zippers, and vegetable-tanned leather trim.',
    specs: [
      { label: 'Volume', value: '22 Liters' },
      { label: 'Laptop Fit', value: 'Up to 16" Suspended Sleeve' },
      { label: 'Shell', value: '18oz Weatherproof Waxed Canvas' },
      { label: 'Weight', value: '980 g' }
    ]
  },
  {
    name: 'Minimalist Titanium Field Watch',
    slug: 'minimalist-titanium-field-watch',
    brand: 'Chrono Studio',
    category: 'Accessories',
    price: 14999,
    originalPrice: null,
    image: '/images/products/minimalist-titanium-field-watch.svg',
    countInStock: 11,
    featured: false,
    description:
      'Grade-2 bead-blasted titanium case with sapphire crystal, Swiss Super-LumiNova markers, and a quick-release FKM fluoroelastomer strap.',
    specs: [
      { label: 'Case Diameter', value: '39mm Grade-2 Titanium' },
      { label: 'Crystal', value: 'Sapphire w/ AR Coating' },
      { label: 'Water Resistance', value: '100m / 10 ATM' },
      { label: 'Movement', value: 'Japanese Automatic Caliber' }
    ]
  },
  {
    name: 'Stride Knit Trail Runners',
    slug: 'stride-knit-trail-runners',
    brand: 'TerraStride',
    category: 'Footwear',
    price: 7999,
    originalPrice: 9499,
    image: '/images/products/stride-knit-trail-runners.svg',
    countInStock: 19,
    featured: true,
    description:
      'Engineered ripstop-knit upper over a dual-density nitrogen-infused midsole and high-traction lugged Vibram outsole built for urban paths and gravel trails.',
    specs: [
      { label: 'Drop', value: '6mm Heel-to-Toe' },
      { label: 'Outsole', value: 'All-Terrain Lugged Rubber' },
      { label: 'Upper', value: 'Breathable Recycled Ripstop Knit' },
      { label: 'Weight', value: '278 g (US 9)' }
    ]
  },
  {
    name: 'Court Low Full-Grain Sneakers',
    slug: 'court-low-full-grain-sneakers',
    brand: 'TerraStride',
    category: 'Footwear',
    price: 6999,
    originalPrice: null,
    image: '/images/products/court-low-full-grain-sneakers.svg',
    countInStock: 25,
    featured: false,
    description:
      'Clean architectural silhouette handcrafted from Italian full-grain calfskin leather, lined with breathable micro-suede and stitched onto a natural Margom cupsole.',
    specs: [
      { label: 'Upper', value: 'Italian Full-Grain Leather' },
      { label: 'Sole', value: 'Stitched Natural Rubber Cupsole' },
      { label: 'Footbed', value: 'Cork-Topped OrthoLite Insole' },
      { label: 'Laces', value: 'Waxed Organic Cotton' }
    ]
  }
];

async function seedDatabase() {
  await connectDB();
  console.log('Connected to MongoDB. Resetting collections...');

  await Promise.all([
    Order.deleteMany({}),
    Cart.deleteMany({}),
    Product.deleteMany({}),
    User.deleteMany({})
  ]);

  const customer = await User.create({
    name: 'Alex Morgan',
    email: 'alex@ateliermarket.dev',
    password: 'Customer123!',
    role: 'customer',
    defaultAddress: {
      fullName: 'Alex Morgan',
      phone: '+91 98765 43210',
      street: '42 Indiranagar 100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      country: 'India'
    }
  });

  const adminUser = await User.create({
    name: 'Store Admin',
    email: 'admin@ateliermarket.dev',
    password: 'Admin123!',
    role: 'admin'
  });

  const productsWithReviews = SEED_PRODUCTS.map((product, index) => {
    const baseReviews =
      index % 2 === 0
        ? [
            {
              user: customer._id,
              name: customer.name,
              rating: 5,
              comment: 'Build quality feels exceptional right out of the box. Great value for money.'
            },
            {
              user: adminUser._id,
              name: 'Jordan Lee',
              rating: 4,
              comment: 'Thoughtful design and fast shipping. Fits seamlessly into daily use.'
            }
          ]
        : [
            {
              user: customer._id,
              name: customer.name,
              rating: 5,
              comment: 'Clean aesthetic, reliable materials, and accurate sizing/specs.'
            }
          ];

    const avg =
      baseReviews.reduce((sum, r) => sum + r.rating, 0) / baseReviews.length;

    return {
      ...product,
      reviews: baseReviews,
      numReviews: baseReviews.length,
      rating: Math.round(avg * 10) / 10
    };
  });

  const insertedProducts = await Product.insertMany(productsWithReviews);

  console.log(`Seeded ${insertedProducts.length} products and 2 demo users.`);
  console.log('Demo Customer -> alex@ateliermarket.dev / Customer123!');
  console.log('Demo Admin    -> admin@ateliermarket.dev / Admin123!');
  await mongoose.disconnect();
}

if (process.argv[1]?.endsWith('seed.js')) {
  seedDatabase().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
