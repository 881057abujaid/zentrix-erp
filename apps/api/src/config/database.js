import mongoose from "mongoose";

import { env } from "./env.js";

const connectDatabase = async () => {
    try {
        await mongoose.connect(env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
        });

        console.log("MongoDB connected successfully.");
        console.log(`Database: ${mongoose.connection.name}`);
    } catch (error) {
        console.error("MongoDB connection failed.");
        console.error(error.message);

        throw error;
    }
};

const disconnectDatabase = async () => {
    try {
        if (mongoose.connection.readyState === 0) {
            return;
        }

        await mongoose.disconnect();

        console.log("MongoDB disconnected successfully.");
    } catch (error) {
        console.error("MongoDB disconnection failed.");
        console.error(error.message);

        throw error;
    }
};

export {
    connectDatabase,
    disconnectDatabase,
};