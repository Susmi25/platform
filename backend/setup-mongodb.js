const { MongoClient } = require('mongodb');
const mongoose = require('mongoose');

async function setupMongoDB() {
  try {
    console.log('🔍 Checking MongoDB connection...');
    
    // Try to connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blog-platform', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000
    });
    
    console.log('✅ MongoDB connected successfully!');
    
    // Create a test user to verify everything works
    const User = require('./models/User');
    const testUser = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    
    await testUser.save();
    console.log('✅ Test user created successfully!');
    
    // Clean up
    await User.deleteOne({ email: 'test@example.com' });
    console.log('✅ Test user cleaned up!');
    
    await mongoose.connection.close();
    console.log('✅ MongoDB setup complete!');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\n📋 To fix this issue:');
    console.log('1. Install MongoDB locally: https://www.mongodb.com/try/download/community');
    console.log('2. Start MongoDB service');
    console.log('3. Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas');
    process.exit(1);
  }
}

setupMongoDB();
