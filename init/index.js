const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listings.js');
const User = require('../models/user.js');

const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderLust";

async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to DB");
    await initDB();
    await mongoose.disconnect();
    console.log("Database connection closed");
}

const initDB = async () => {
    await Listing.deleteMany({});
    
    // Find an existing user or fallback to default ID
    const defaultUser = await User.findOne({ username: "delta-student" }) || await User.findOne({});
    const ownerId = defaultUser ? defaultUser._id : "6a8820fa16fa91115ba9338e";

    const listingsToInsert = initData.data.map((obj) => ({
        ...obj,
        owner: ownerId,
    }));

    await Listing.insertMany(listingsToInsert);
    console.log(`Successfully initialized ${listingsToInsert.length} listings in DB!`);
};

main().catch((err) => {
    console.error("Initialization error:", err);
});