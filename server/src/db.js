import mongoose from 'mongoose';
import env from './config/env.js';

// Connects to MongoDB. If MONGODB_URI is set we use it. Otherwise we spin up a
// local in-process MongoDB (mongodb-memory-server) with a PERSISTENT data path,
// so a developer needs zero setup and data survives restarts.
//
// Production points MONGODB_URI at MongoDB Atlas / AWS DocumentDB.

let memoryServer = null;

export async function connectDB() {
 let uri = env.mongoUri;

 if (!uri) {
 const { MongoMemoryServer } = await import('mongodb-memory-server');
 const path = await import('node:path');
 const url = await import('node:url');
 const dir = path.dirname(url.fileURLToPath(import.meta.url));
 const dbPath = path.resolve(dir, '..', '.mongo-data');
 await import('node:fs').then((fs) => fs.mkdirSync(dbPath, { recursive: true }));

 memoryServer = await MongoMemoryServer.create({
 instance: { port: 27017, dbName: 'examplehealth', dbPath, storageEngine: 'wiredTiger' },
 });
 uri = memoryServer.getUri('examplehealth');
 console.log('🗄️ Local MongoDB (in-process, persistent) started');
 }

 mongoose.set('strictQuery', true);
 await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
 console.log(`🗄️ MongoDB connected → ${mongoose.connection.host}/${mongoose.connection.name}`);
 return mongoose.connection;
}

export async function disconnectDB() {
 await mongoose.disconnect();
 if (memoryServer) await memoryServer.stop();
}

export default connectDB;
