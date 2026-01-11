const { MongoMemoryServer } = require('mongodb-memory-server');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

(async () => {
    try {
        console.log("Starting MongoDB Memory Server...");
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        console.log("MongoMemoryServer started at:", uri);

        // Override env
        process.env.MONGO_URI = uri;

        // We need to require server.js, but since it connects immediately, we might need to handle it.
        // Actually server.js does `mongoose.connect(process.env.MONGO_URI)`.
        // Since we set process.env.MONGO_URI *before* requiring, it should pick it up.

        require('./server');

    } catch (err) {
        console.error("Failed to start memory server:", err);
    }
})();
