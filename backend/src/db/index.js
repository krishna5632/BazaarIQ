import dns from 'dns';
import mongoose from 'mongoose';

import { DB_NAME } from '../constants.js';

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI;

        if (!mongoUri) {
            throw new Error('MONGODB_URI is not defined. Check your .env file and dotenv configuration.');
        }

        if (mongoUri.startsWith('mongodb+srv://')) {
            dns.setServers(['8.8.8.8', '1.1.1.1']);
        }
        // Connect without concatenating DB name into the URI string.
        // Use the `dbName` option to avoid accidental leading/trailing slash issues
        // which can produce invalid namespaces like `/CampusFlow.users`.
        const connectionInstance = await mongoose.connect(mongoUri, {
            dbName: DB_NAME,
            // Optional: additional options can be set here
            // useNewUrlParser/useUnifiedTopology are default in modern mongoose
        });

        console.log(`connected to MongoDB at ${connectionInstance.connection.host}`)
    } catch (error) {
        console.log("Error connecting to MongoDB:", error);

        if (error.code === 'ECONNREFUSED' && error.syscall === 'querySrv') {
            console.log(
                'MongoDB SRV DNS lookup failed. Check your network/DNS or switch to a direct mongodb:// connection string if Atlas SRV is unavailable.'
            );
        }

        process.exit(1); // Exit the process with failure 
    } 
}

export default connectDB; 