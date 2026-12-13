import {
  MongoServerError,
  type Collection,
  type Db,
  type Document,
} from 'mongodb';

export const TASKS_COLLECTION = 'tasks';

const tasksValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: [
      '_id',
      'projectId',
      'title',
      'description',
      'labels',
      'status',
      'priority',
      'dueDate',
      'createdAt',
    ],
    properties: {
      _id: { bsonType: 'string' },
      projectId: { bsonType: 'string' },
      title: { bsonType: 'string', minLength: 1 },
      description: { bsonType: ['string', 'null'] },
      labels: {
        bsonType: 'array',
        items: { bsonType: 'string' },
      },
      status: { enum: ['TODO', 'IN_PROGRESS', 'DONE'] },
      priority: { enum: ['LOW', 'MEDIUM', 'HIGH'] },
      dueDate: { bsonType: ['date', 'null'] },
      createdAt: { bsonType: 'date' },
    },
    additionalProperties: false,
  },
};

export interface TaskDocument extends Document {
  _id: string;
  projectId: string;
  title: string;
  description: string | null;
  labels: string[];
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate: Date | null;
  createdAt: Date;
}

export type TasksCollection = Collection<TaskDocument>;

export async function ensureTasksCollection(db: Db): Promise<void> {
  try {
    await db.createCollection<TaskDocument>(TASKS_COLLECTION, {
      validator: tasksValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  } catch (error) {
    if (!(error instanceof MongoServerError) || error.code !== 48) {
      throw error;
    }

    await db.command({
      collMod: TASKS_COLLECTION,
      validator: tasksValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  }
}
