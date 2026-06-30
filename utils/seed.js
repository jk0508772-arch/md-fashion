require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const products = [
  {
    name: 'The Luxe Leather Tote',
    description: 'A timeless classic crafted from premium full-grain leather. Spacious enough for all your daily essentials with elegant gold hardware. Features a zippered inner pocket and two open pockets. Perfect for work and weekend adventures alike.',
    price: 12500,
    discountPrice: null,
    category: 'Tote Bags',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
    ],
    stock: 25,
    ratings: 4.8,
    numReviews: 124,
    featured: true, trending: true, bestSeller: true, newArrival: false,
    color: 'Caramel Brown',
    material: 'Full-Grain Leather',
    tags: ['leather', 'tote', 'classic', 'work bag']
  },
  {
    name: 'Velvet Evening Clutch',
    description: 'An exquisite velvet clutch adorned with intricate beadwork. The perfect companion for dinner parties, weddings, and formal events. Comes with a detachable gold chain strap for versatile styling.',
    price: 5800,
    discountPrice: 4200,
    category: 'Clutches',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80',
      'https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=800&q=80'
    ],
    stock: 18,
    ratings: 4.9,
    numReviews: 87,
    featured: true, trending: true, bestSeller: false, newArrival: true,
    color: 'Rose Gold',
    material: 'Velvet with Satin Lining',
    tags: ['clutch', 'evening', 'party', 'velvet', 'beaded']
  },
  {
    name: 'Quilted Chain Shoulder Bag',
    description: 'Inspired by iconic fashion houses, this quilted shoulder bag features a classic diamond pattern and interlocking chain strap. Compact yet surprisingly spacious — an everyday luxury.',
    price: 9500,
    discountPrice: null,
    category: 'Shoulder Bags',
    images: [
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&q=80'
    ],
    stock: 12,
    ratings: 4.7,
    numReviews: 203,
    featured: false, trending: true, bestSeller: true, newArrival: false,
    color: 'Cream White',
    material: 'Quilted Lambskin',
    tags: ['shoulder bag', 'quilted', 'chain', 'classic', 'luxury']
  },
  {
    name: 'Classic Boston Satchel',
    description: 'A structured doctor-style satchel that blends vintage charm with modern functionality. Premium pebbled leather exterior, brass-tone hardware, and an organizational interior make this a must-have.',
    price: 15000,
    discountPrice: null,
    category: 'Handbags',
    images: [
      'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80'
    ],
    stock: 8,
    ratings: 4.6,
    numReviews: 156,
    featured: true, trending: false, bestSeller: true, newArrival: false,
    color: 'Cognac',
    material: 'Pebbled Leather',
    tags: ['satchel', 'structured', 'handbag', 'office', 'classic']
  },
  {
    name: 'Mini Saddle Crossbody',
    description: 'Channel effortless street style with this mini saddle bag. Features an adjustable crossbody strap and secure zip-top closure. Perfect for keeping your essentials close while looking absolutely chic.',
    price: 7800,
    discountPrice: 5990,
    category: 'Crossbody',
    images: [
      'https://images.unsplash.com/photo-1591561954555-607968c989ab?w=800&q=80',
      'https://images.unsplash.com/photo-1614179818511-2f7f4cd5bad6?w=800&q=80'
    ],
    stock: 30,
    ratings: 4.5,
    numReviews: 92,
    featured: false, trending: true, bestSeller: false, newArrival: true,
    color: 'Tan',
    material: 'Genuine Leather',
    tags: ['crossbody', 'mini', 'saddle bag', 'casual', 'everyday']
  },
  {
    name: 'Woven Rattan Beach Tote',
    description: 'Handcrafted by artisans, this natural rattan tote is your perfect summer companion. Lightweight yet durable, with a canvas inner lining. Pairs beautifully with resort wear and sundresses.',
    price: 4200,
    discountPrice: null,
    category: 'Tote Bags',
    images: [
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&q=80',
      'https://images.unsplash.com/photo-1605733160314-4fc7dac4bb16?w=800&q=80'
    ],
    stock: 22,
    ratings: 4.4,
    numReviews: 68,
    featured: false, trending: false, bestSeller: false, newArrival: true,
    color: 'Natural',
    material: 'Rattan & Canvas',
    tags: ['rattan', 'beach bag', 'summer', 'natural', 'casual']
  },
  {
    name: 'Gold Frame Minaudière',
    description: 'A statement piece for the modern glamour queen. This rigid-frame minaudière in metallic gold is encrusted with crystal details and comes with a dainty wrist chain. Be unforgettable.',
    price: 8900,
    discountPrice: null,
    category: 'Clutches',
    images: [
      'https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=800&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80'
    ],
    stock: 10,
    ratings: 4.9,
    numReviews: 45,
    featured: false, trending: true, bestSeller: false, newArrival: false,
    color: 'Gold',
    material: 'Metal with Crystal Embellishments',
    tags: ['clutch', 'gold', 'formal', 'wedding', 'bridal']
  },
  {
    name: 'Bucket Drawstring Bag',
    description: 'The effortlessly cool bucket bag that goes from office to evening with ease. Soft lambskin leather with a tonal drawstring closure and adjustable shoulder strap. A wardrobe essential.',
    price: 8500,
    discountPrice: 7200,
    category: 'Shoulder Bags',
    images: [
      'https://images.unsplash.com/photo-1547496502-affa22d38842?w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
    ],
    stock: 14,
    ratings: 4.6,
    numReviews: 112,
    featured: false, trending: false, bestSeller: true, newArrival: false,
    color: 'Black',
    material: 'Soft Lambskin',
    tags: ['bucket bag', 'drawstring', 'casual', 'everyday', 'versatile']
  },
  {
    name: 'Rose Pink Mini Backpack',
    description: 'Cute meets functional in this petite backpack. Adjustable straps, multiple pockets, and a gorgeous rose pink hue make it the perfect companion for students and young professionals alike.',
    price: 6500,
    discountPrice: null,
    category: 'Handbags',
    images: [
      'https://images.unsplash.com/photo-1614179818511-2f7f4cd5bad6?w=800&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80'
    ],
    stock: 20,
    ratings: 4.3,
    numReviews: 78,
    featured: false, trending: false, bestSeller: false, newArrival: true,
    color: 'Rose Pink',
    material: 'Faux Leather',
    tags: ['backpack', 'mini', 'pink', 'student', 'trendy']
  },
  {
    name: 'Structured Top-Handle Bag',
    description: 'Sophisticated and powerful. This structured top-handle bag is crafted from smooth leather with a polished top handle and detachable shoulder strap. A boardroom to brunch icon.',
    price: 13500,
    discountPrice: null,
    category: 'Handbags',
    images: [
      'https://images.unsplash.com/photo-1591561954555-607968c989ab?w=800&q=80',
      'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80'
    ],
    stock: 7,
    ratings: 4.8,
    numReviews: 189,
    featured: true, trending: false, bestSeller: true, newArrival: false,
    color: 'Nude',
    material: 'Smooth Calf Leather',
    tags: ['top handle', 'structured', 'office', 'formal', 'sophisticated']
  },
  {
    name: 'Boho Fringe Crossbody',
    description: 'Embrace your free spirit with this fringe-accented crossbody. Suede leather body with playful tassel details and a braided strap. Casual-chic perfection for weekends and festivals.',
    price: 5500,
    discountPrice: 4500,
    category: 'Crossbody',
    images: [
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80',
      'https://images.unsplash.com/photo-1547496502-affa22d38842?w=800&q=80'
    ],
    stock: 16,
    ratings: 4.5,
    numReviews: 55,
    featured: false, trending: true, bestSeller: false, newArrival: true,
    color: 'Camel',
    material: 'Suede Leather',
    tags: ['crossbody', 'fringe', 'boho', 'suede', 'casual']
  },
  {
    name: 'Pearl Mini Chain Bag',
    description: 'Delicate and dreamy. This pearl-embellished mini bag with a delicate gold chain is the definition of feminine luxury. Holds your phone, cards, and lipstick — everything essential for a magical evening.',
    price: 6800,
    discountPrice: null,
    category: 'Mini Bags',
    images: [
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&q=80',
      'https://images.unsplash.com/photo-1559563362-c667ba5f5480?w=800&q=80'
    ],
    stock: 12,
    ratings: 4.7,
    numReviews: 34,
    featured: false, trending: true, bestSeller: false, newArrival: true,
    color: 'Pearl White',
    material: 'Satin with Pearl Embellishments',
    tags: ['mini bag', 'pearl', 'chain bag', 'evening', 'feminine']
  }
];

const users = [
  {
    name: 'Admin User',
    email: 'admin@mdshop.com',
    password: 'admin123',
    isAdmin: true
  },
  {
    name: 'Aisha Khan',
    email: 'user@mdshop.com',
    password: 'user123',
    isAdmin: false
  }
];

async function seedDatabase() {
  try {
    await connectDB();
    console.log('🌱 Seeding database...\n');

    await Order.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('✅ Cleared existing data');

    const createdUsers = await User.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);
    console.log('   📧 Admin: admin@mdshop.com / admin123');
    console.log('   📧 User:  user@mdshop.com / user123');

    // Add sample reviews to some products
    const adminUser = createdUsers[0];
    const sampleUser = createdUsers[1];

    const productsWithReviews = products.map((p, i) => {
      if (i < 4) {
        return {
          ...p,
          reviews: [
            { user: sampleUser._id, name: sampleUser.name, rating: 5, comment: 'Absolutely love this bag! The quality is amazing and it looks even better in person.' },
            { user: adminUser._id, name: 'Sana Ahmed', rating: 4, comment: 'Beautiful bag, great quality. Arrived quickly and packaging was lovely.' }
          ]
        };
      }
      return p;
    });

    const createdProducts = await Product.insertMany(productsWithReviews);
    console.log(`✅ Created ${createdProducts.length} products`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('🚀 Run "npm run dev" to start the server\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    process.exit(1);
  }
}

seedDatabase();
