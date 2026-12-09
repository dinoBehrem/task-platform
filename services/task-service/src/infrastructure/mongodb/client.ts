import { MongoClient } from 'mongodb';
import { environment } from '../../config/environment.js';

export const mongoClient = new MongoClient(environment.mongoUri);
