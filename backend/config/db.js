const mongoose = require('mongoose');

const TARGET_DB_NAME = 'khan_bike_modification';

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/khan_bike_modification';
    
    // Explicitly enforce khan_bike_modification database
    const conn = await mongoose.connect(uri, {
      dbName: TARGET_DB_NAME,
      autoIndex: true
    });

    const activeDbName = conn.connection.name;
    console.log(`[MongoDB Connected] Host: ${conn.connection.host}`);
    console.log(`[MongoDB Target Database]: ${activeDbName}`);

    if (activeDbName !== TARGET_DB_NAME) {
      console.warn(`[WARNING] Active DB is '${activeDbName}', expected '${TARGET_DB_NAME}'!`);
    } else {
      console.log(`[MongoDB Verification] Successfully confirmed active database: '${TARGET_DB_NAME}'`);
    }

    return conn;
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
