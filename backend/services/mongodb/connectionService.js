const mongoose = require('mongoose');
const appConfig = require('../../config/appConfig');

async function connectMongoDB() {
  try {
    await mongoose.connect(appConfig.mongodb.connectString);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

module.exports = { connectMongoDB };

