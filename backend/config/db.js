// config/db.js
// This file connects our app to MongoDB database
// Think of it like plugging in a phone charger - this establishes the connection

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // mongoose.connect() tries to open a connection to MongoDB
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit the process if we can't connect to DB - app can't run without DB
    process.exit(1);
  }
};

module.exports = connectDB;
