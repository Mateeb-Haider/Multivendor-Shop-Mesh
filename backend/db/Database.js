const mongoose = require("mongoose");

// Retry instead of crashing: on a cold start the first attempt can fail briefly.
// Queries wait (mongoose buffers them) until a retry connects.
const connecDatabase = async (attempt = 1) => {
  try {
    const data = await mongoose.connect(process.env.DB_URL);
    console.log(`mongo db connected with server ${data.connection.host}`);
  } catch (err) {
    console.log(`mongo db connection attempt ${attempt} failed: ${err.message}`);
    if (attempt < 5) {
      setTimeout(() => connecDatabase(attempt + 1), attempt * 2000);
    }
  }
};

module.exports = connecDatabase;
