import type { Db } from 'mongodb';
import type { Task } from '../../domain/tasks/task.js';
import type { TaskRepository } from '../../application/tasks/task.repository.js';
import type { TaskDocument, TasksCollection } from './collections.js';

export class MongoTaskRepository implements TaskRepository {
  private readonly collection: TasksCollection;

  constructor(db: Db) {
    this.collection = db.collection<TaskDocument>('tasks');
  }

  async findByProject(projectId: string): Promise<Task[]> {
    const documents = await this.collection.find({ projectId }).toArray();
    return documents.map(this.toDomain);
  }

  async findById(id: string): Promise<Task | null> {
    const document = await this.collection.findOne({ _id: id });
    return document ? this.toDomain(document) : null;
  }

  async create(task: Task): Promise<Task> {
    await this.collection.insertOne(this.toDocument(task));
    return task;
  }

  async update(task: Task): Promise<Task> {
    await this.collection.replaceOne(
      { _id: task._id },
      this.toDocument(task),
    );
    return task;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.collection.deleteOne({ _id: id });
    return result.deletedCount === 1;
  }

  private readonly toDomain = (document: TaskDocument): Task => ({
    _id: document._id,
    projectId: document.projectId,
    title: document.title,
    description: document.description ?? null,
    labels: document.labels ?? [],
    status: document.status,
    priority: document.priority,
    dueDate: document.dueDate ? new Date(document.dueDate) : null,
    createdAt: new Date(document.createdAt),
  });

  private readonly toDocument = (task: Task): TaskDocument => ({
    _id: task._id,
    projectId: task.projectId,
    title: task.title,
    description: task.description,
    labels: task.labels,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    createdAt: task.createdAt,
  });
}
