import { MongoClient } from 'mongodb';

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error('MONGODB_URI must be set before starting the Task Service.');
}

export const mongoClient = new MongoClient(mongoUri);
