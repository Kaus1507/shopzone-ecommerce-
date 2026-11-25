require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const products = require('../data/seedCatalog');

const seedDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in .env');
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');

    await Product.deleteMany({});
    console.log('Products collection cleared.');

    const inserted = await Product.insertMany(products);
    console.log(`Successfully seeded ${inserted.length} products.`);

    await mongoose.disconnect();
    console.log('MongoDB disconnected. Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDB();
