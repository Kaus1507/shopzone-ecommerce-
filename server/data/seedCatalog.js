const products = [
  // Electronics (4)
  {
    _id: '65f1a0000000000000000001',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description:
      'Industry-leading active noise canceling with Auto NC Optimizer, 30-hour battery life with USB-C quick charging, and crystal-clear hands-free calling.',
    price: 24990,
    category: 'Electronics',
    brand: 'Sony',
    stock: 45,
    images: ['/products/sony-wh1000xm5.svg'],
    ratings: { average: 4.8, count: 1240 },
    tags: ['audio', 'headphones', 'wireless', 'anc', 'travel', 'work', 'music', 'gift'],
    bestFor: 'Remote workers, frequent flyers, and music lovers',
  },
  {
    _id: '65f1a0000000000000000002',
    name: 'Apple MacBook Air 13" M3',
    description:
      'Supercharged by the Apple M3 chip with up to 18 hours battery life, brilliant Liquid Retina display, fanless silent design, and 1080p FaceTime HD camera.',
    price: 114900,
    category: 'Electronics',
    brand: 'Apple',
    stock: 20,
    images: ['/products/macbook-air-m3.svg'],
    ratings: { average: 4.9, count: 876 },
    tags: ['laptop', 'coding', 'office', 'wfh', 'productivity', 'creator', 'study'],
    bestFor: 'Developers, students, and mobile professionals',
  },
  {
    _id: '65f1a0000000000000000003',
    name: 'Samsung 55" QLED 4K Smart TV',
    description:
      'Quantum Dot technology for 100% color volume, 120Hz Motion Xcelerator, built-in voice assistants, and sleek AirSlim bezel design.',
    price: 64990,
    category: 'Electronics',
    brand: 'Samsung',
    stock: 15,
    images: ['/products/samsung-qled-tv.svg'],
    ratings: { average: 4.6, count: 532 },
    tags: ['tv', 'home theater', 'movies', 'gaming', 'living room', 'entertainment'],
    bestFor: 'Home cinema setups and console gamers',
  },
  {
    _id: '65f1a0000000000000000004',
    name: 'Logitech MX Master 3S Mouse',
    description:
      'Ultra-fast MagSpeed electromagnetic scrolling, 8K DPI darkfield sensor that tracks on glass, whisper-quiet clicks, and multi-device Flow.',
    price: 8995,
    category: 'Electronics',
    brand: 'Logitech',
    stock: 80,
    images: ['/products/logitech-mx-master.svg'],
    ratings: { average: 4.7, count: 2103 },
    tags: ['mouse', 'office', 'wfh', 'desk', 'ergonomic', 'coding', 'productivity', 'gift'],
    bestFor: 'Desk setups, engineers, and creative workflows',
  },

  // Clothing (3)
  {
    _id: '65f1a0000000000000000005',
    name: "Levi's 501 Original Fit Jeans",
    description:
      'The iconic straight-leg blue denim with signature button fly, breathable 100% cotton weave, and timeless 5-pocket everyday styling.',
    price: 3499,
    category: 'Clothing',
    brand: "Levi's",
    stock: 120,
    images: ['/products/levis-501-jeans.svg'],
    ratings: { average: 4.5, count: 3410 },
    tags: ['denim', 'jeans', 'casual', 'fashion', 'apparel', 'everyday'],
    bestFor: 'Everyday casual wear and timeless wardrobe staples',
  },
  {
    _id: '65f1a0000000000000000006',
    name: 'Nike Air Max 270 Sneakers',
    description:
      "Nike's tall Air Max heel unit delivers all-day cushioned comfort with a breathable engineered mesh upper and sleek lifestyle silhouette.",
    price: 11995,
    category: 'Clothing',
    brand: 'Nike',
    stock: 60,
    images: ['/products/nike-airmax-270.svg'],
    ratings: { average: 4.6, count: 1890 },
    tags: ['shoes', 'sneakers', 'running', 'walking', 'fitness', 'streetwear', 'gift'],
    bestFor: 'Daily walks, streetwear styling, and travel comfort',
  },
  {
    _id: '65f1a0000000000000000007',
    name: 'The North Face Thermoball Eco Jacket',
    description:
      'Lightweight recycled synthetic insulation that keeps you warm even in damp weather. Packs neatly into its own chest pocket for travel.',
    price: 14990,
    category: 'Clothing',
    brand: 'The North Face',
    stock: 35,
    images: ['/products/tnf-eco-jacket.svg'],
    ratings: { average: 4.7, count: 740 },
    tags: ['jacket', 'winter', 'outdoor', 'travel', 'hiking', 'warm'],
    bestFor: 'Winter trips, trekking, and lightweight layering',
  },

  // Books (2)
  {
    _id: '65f1a0000000000000000008',
    name: 'Atomic Habits by James Clear',
    description:
      'An actionable framework to build lasting good habits, break bad ones, and master tiny daily behaviors that lead to remarkable results.',
    price: 499,
    category: 'Books',
    brand: 'Penguin Random House',
    stock: 200,
    images: ['/products/atomic-habits.svg'],
    ratings: { average: 4.9, count: 54320 },
    tags: ['book', 'habits', 'self improvement', 'productivity', 'gift', 'reading'],
    bestFor: 'Anyone looking to build better routines and focus',
  },
  {
    _id: '65f1a0000000000000000009',
    name: 'The Psychology of Money by Morgan Housel',
    description:
      'Timeless lessons on wealth, greed, and happiness told through 19 engaging short stories about how real people think about money.',
    price: 399,
    category: 'Books',
    brand: 'Harriman House',
    stock: 180,
    images: ['/products/psychology-of-money.svg'],
    ratings: { average: 4.8, count: 32100 },
    tags: ['book', 'finance', 'investing', 'wealth', 'reading', 'gift'],
    bestFor: 'First-time investors and personal finance readers',
  },

  // Home & Garden (3)
  {
    _id: '65f1a0000000000000000010',
    name: 'Instant Pot Duo 7-in-1 Electric Cooker',
    description:
      '7 appliances in 1: pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and food warmer with 14 smart programs.',
    price: 7999,
    category: 'Home & Garden',
    brand: 'Instant Pot',
    stock: 55,
    images: ['/products/instant-pot-duo.svg'],
    ratings: { average: 4.7, count: 87400 },
    tags: ['kitchen', 'cooking', 'meal prep', 'home', 'appliance', 'gift'],
    bestFor: 'Busy home cooks and quick weeknight meals',
  },
  {
    _id: '65f1a0000000000000000011',
    name: 'Dyson V15 Detect Cordless Vacuum',
    description:
      'Precision illumination beam reveals invisible dust on hard floors while intelligent piezo sensors adapt suction power in real time.',
    price: 54900,
    category: 'Home & Garden',
    brand: 'Dyson',
    stock: 25,
    images: ['/products/dyson-v15.svg'],
    ratings: { average: 4.8, count: 4320 },
    tags: ['vacuum', 'cleaning', 'home', 'cordless', 'smart home'],
    bestFor: 'Allergy-sensitive homes and effortless deep cleaning',
  },
  {
    _id: '65f1a0000000000000000012',
    name: 'Philips Hue Smart LED Starter Kit',
    description:
      'Transform any room with 16 million colors and warm-to-cool white ambiance. Voice control compatible with Alexa, Google Home, and Siri.',
    price: 4990,
    category: 'Home & Garden',
    brand: 'Philips',
    stock: 42,
    images: ['/products/philips-hue-kit.svg'],
    ratings: { average: 4.6, count: 2180 },
    tags: ['lighting', 'smart home', 'desk', 'wfh', 'ambiance', 'gift'],
    bestFor: 'Desk setups, cozy bedrooms, and smart home starters',
  },

  // Sports (2)
  {
    _id: '65f1a0000000000000000013',
    name: 'Fitbit Charge 6 Fitness Tracker',
    description:
      'Built-in GPS, 24/7 heart rate and sleep score tracking, 40+ workout modes, and 7-day battery life in a slim swimproof band.',
    price: 13999,
    category: 'Sports',
    brand: 'Fitbit',
    stock: 70,
    images: ['/products/fitbit-charge6.svg'],
    ratings: { average: 4.5, count: 6540 },
    tags: ['fitness', 'watch', 'tracker', 'workout', 'running', 'health', 'gift'],
    bestFor: 'Runners, gym-goers, and daily step & sleep tracking',
  },
  {
    _id: '65f1a0000000000000000014',
    name: 'Boldfit Pro Grip Yoga & Workout Mat',
    description:
      '6mm high-density eco-friendly TPE cushioning with dual-sided anti-slip texture and carrying strap for yoga, pilates, and HIIT.',
    price: 1299,
    category: 'Sports',
    brand: 'Boldfit',
    stock: 95,
    images: ['/products/yoga-workout-mat.svg'],
    ratings: { average: 4.7, count: 4230 },
    tags: ['yoga', 'fitness', 'workout', 'gym', 'home workout', 'health', 'gift'],
    bestFor: 'Home workouts, stretching, and yoga practice',
  },

  // Beauty (2)
  {
    _id: '65f1a0000000000000000015',
    name: "L'Oréal Paris 1.5% Hyaluronic Acid Serum",
    description:
      'Dermatologist-validated hydrating serum that visibly plumps dry skin, smooths fine lines, and leaves a fresh, non-sticky glow.',
    price: 999,
    category: 'Beauty',
    brand: "L'Oréal Paris",
    stock: 150,
    images: ['/products/loreal-serum.svg'],
    ratings: { average: 4.6, count: 12300 },
    tags: ['skincare', 'serum', 'hydration', 'dry skin', 'glow', 'beauty', 'gift'],
    bestFor: 'Dry or dehydrated skin needing daily moisture boost',
  },
  {
    _id: '65f1a0000000000000000016',
    name: 'Olaplex No. 3 Hair Perfector',
    description:
      'At-home bond-building treatment that reduces breakage and visibly strengthens damaged, heat-styled, or color-treated hair.',
    price: 2950,
    category: 'Beauty',
    brand: 'Olaplex',
    stock: 90,
    images: ['/products/olaplex-no3.svg'],
    ratings: { average: 4.7, count: 8900 },
    tags: ['haircare', 'repair', 'beauty', 'selfcare', 'gift'],
    bestFor: 'Damaged, dry, or color-treated hair restoration',
  },

  // Toys (2)
  {
    _id: '65f1a0000000000000000017',
    name: 'LEGO Technic Bugatti Bolide 42151',
    description:
      '905-piece engineering model kit featuring a working W16 engine with moving pistons, functional steering, and scissor doors. Ages 9+.',
    price: 4499,
    category: 'Toys',
    brand: 'LEGO',
    stock: 40,
    images: ['/products/lego-bugatti.svg'],
    ratings: { average: 4.8, count: 3210 },
    tags: ['lego', 'kids', 'toy', 'car', 'building', 'stem', 'gift'],
    bestFor: 'Kids 9+, motorsport fans, and LEGO collectors',
  },
  {
    _id: '65f1a0000000000000000018',
    name: 'Hot Wheels Ultimate Garage Playset',
    description:
      'Multi-level stunt tower with dual elevators, loop race track, and storage for 100+ die-cast cars. Includes 2 starter vehicles.',
    price: 6999,
    category: 'Toys',
    brand: 'Hot Wheels',
    stock: 30,
    images: ['/products/hotwheels-garage.svg'],
    ratings: { average: 4.6, count: 1870 },
    tags: ['toys', 'kids', 'cars', 'playset', 'gift'],
    bestFor: 'Young car enthusiasts and creative indoor play',
  },

  // Automotive (2)
  {
    _id: '65f1a0000000000000000019',
    name: 'Garmin DriveSmart 66 GPS Navigator',
    description:
      'Bright 6-inch edge-to-edge display with voice assist, live traffic, speed camera alerts, and built-in trip planning.',
    price: 16990,
    category: 'Automotive',
    brand: 'Garmin',
    stock: 50,
    images: ['/products/garmin-gps.svg'],
    ratings: { average: 4.5, count: 2340 },
    tags: ['car', 'gps', 'navigation', 'roadtrip', 'driving', 'auto'],
    bestFor: 'Long highway road trips and dedicated offline navigation',
  },
  {
    _id: '65f1a0000000000000000020',
    name: 'NOCO Boost Plus GB40 Jump Starter',
    description:
      'Compact 1000-amp lithium car battery jump starter for up to 6L petrol engines, plus built-in USB power bank and 100-lumen LED flashlight.',
    price: 9490,
    category: 'Automotive',
    brand: 'NOCO',
    stock: 65,
    images: ['/products/noco-jumpstarter.svg'],
    ratings: { average: 4.8, count: 15600 },
    tags: ['car', 'emergency', 'battery', 'roadtrip', 'auto', 'safety'],
    bestFor: 'Every car glovebox for roadside peace of mind',
  },
];

module.exports = products;
