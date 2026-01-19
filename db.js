const mongoose = require('mongoose');

async function connectDB() {
  await mongoose.connect('mongodb://127.0.0.1:27017/olx_bot');

  console.log('DB connected');
}

const adSchema = new mongoose.Schema(
  {
    olxId: Number,
    title: String,
    url: String,
    price: String,
    rayon: String,
    description: String,
    city: String,
    region: String,
    lat: Number,
    lon: Number,
    image: String,
  },
  { timestamps: true },
);

const Ad = mongoose.model('Ad', adSchema);

module.exports = { connectDB, Ad };
