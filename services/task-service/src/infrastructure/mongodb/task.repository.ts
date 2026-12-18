import type { Db, Filter } from 'mongodb';
import type { Task } from '../../domain/tasks/task.js';
import type {
  TaskFilters,
  TaskRepository,
  TaskSort,
  TaskStatusCount,
} from '../../application/tasks/task.repository.js';
import type { TaskStatus } from '../../domain/tasks/task-status.js';
import type { TaskDocument, TasksCollection } from './collections.js';
import {
  decodeTaskCursor,
  type TaskCursorPayload,
} from '../../application/tasks/task-cursor.js';

export class MongoTaskRepository implements TaskRepository {
  private readonly collection: TasksCollection;

  constructor(db: Db) {
    this.collection = db.collection<TaskDocument>('tasks');
  }

  async findByProject(
    projectId: string,
    filters?: TaskFilters,
    sort?: TaskSort,
  ): Promise<Task[]> {
    const query = {
      projectId,
      ...(filters?.status ? { status: filters.status } : {}),
      ...(filters?.priority ? { priority: filters.priority } : {}),
      ...(filters?.label ? { labels: filters.label } : {}),
    };
    const documents = await this.collection.find(query).toArray();
    const tasks = documents.map(this.toDomain);

    if (sort) {
      tasks.sort(this.createComparator(sort));
    }

    return tasks;
  }

  async findPageByProject(
    projectId: string,
    filters?: TaskFilters,
    sort?: TaskSort,
    limit = 51,
    after?: string,
  ): Promise<Task[]> {
    const pageLimit = Math.min(Math.max(limit, 1), 11);
    const isDefaultSort = !sort
      || (sort.field === 'CREATED_AT' && sort.direction === 'DESC');

    if (!isDefaultSort) {
      const tasks = await this.findByProject(projectId, filters, sort);
      let startIndex = 0;

      if (after) {
        const cursor = decodeTaskCursor(after);
        if (cursor.sortField !== sort?.field || cursor.sortDirection !== sort?.direction) {
          throw new Error('Task cursor does not match the requested sort.');
        }
        const cursorIndex = tasks.findIndex((task) => task._id === cursor.id);
        if (cursorIndex >= 0) {
          startIndex = cursorIndex + 1;
        } else {
          startIndex = tasks.findIndex((task) =>
            this.isAfterCursor(task, cursor, sort!),
          );
          if (startIndex < 0) {
            startIndex = tasks.length;
          }
        }
      }

      return tasks.slice(startIndex, startIndex + pageLimit);
    }

    const query = {
      projectId,
      ...(filters?.status ? { status: filters.status } : {}),
      ...(filters?.priority ? { priority: filters.priority } : {}),
      ...(filters?.label ? { labels: filters.label } : {}),
    };

    let pageQuery: Filter<TaskDocument> = query;
    if (after) {
      const cursor = decodeTaskCursor(after);
      if (
        cursor.sortField !== 'CREATED_AT'
        || cursor.sortDirection !== 'DESC'
      ) {
        throw new Error('Task cursor does not match the requested sort.');
      }
      const cursorDate = new Date(cursor.sortValue as string);
      pageQuery = {
        ...query,
        $or: [
          { createdAt: { $lt: cursorDate } },
          { createdAt: cursorDate, _id: { $lt: cursor.id } },
        ],
      };
    }

    const documents = await this.collection
      .find(pageQuery)
      .sort({ createdAt: -1, _id: -1 })
      .limit(pageLimit)
      .toArray();

    return documents.map(this.toDomain);
  }

  private isAfterCursor(
    task: Task,
    cursor: TaskCursorPayload,
    sort: TaskSort,
  ): boolean {
    const direction = sort.direction === 'ASC' ? 1 : -1;
    const priorityRank = { LOW: 0, MEDIUM: 1, HIGH: 2 };
    const taskValue = sort.field === 'CREATED_AT'
      ? task.createdAt.getTime()
      : sort.field === 'DUE_DATE'
        ? task.dueDate?.getTime() ?? null
        : priorityRank[task.priority];
    const cursorValue = sort.field === 'PRIORITY'
      ? priorityRank[String(cursor.sortValue) as keyof typeof priorityRank]
      : cursor.sortValue === null
        ? null
        : sort.field === 'CREATED_AT' || sort.field === 'DUE_DATE'
          ? new Date(String(cursor.sortValue)).getTime()
          : cursor.sortValue;

    if (taskValue === null && cursorValue === null) {
      return direction === 1 ? task._id > cursor.id : task._id < cursor.id;
    }
    if (taskValue === null) {
      return true;
    }
    if (cursorValue === null) {
      return false;
    }

    const comparison = Number(taskValue) - Number(cursorValue);
    if (comparison !== 0) {
      return comparison * direction > 0;
    }
    return direction === 1 ? task._id > cursor.id : task._id < cursor.id;
  }

  countByStatusForProject(projectId: string): Promise<TaskStatusCount[]> {
    return this.collection.aggregate<{ _id: TaskStatus; count: number }>([
      { $match: { projectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]).map(({ _id, count }) => ({ status: _id, count })).toArray();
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

  private readonly createComparator = (sort: TaskSort) => {
    const direction = sort.direction === 'ASC' ? 1 : -1;
    const priorityRank = { LOW: 0, MEDIUM: 1, HIGH: 2 };

    return (left: Task, right: Task): number => {
      if (sort.field === 'PRIORITY') {
        return (
          (priorityRank[left.priority] - priorityRank[right.priority])
          * direction
        );
      }

      const leftValue = sort.field === 'DUE_DATE'
        ? left.dueDate?.getTime()
        : left.createdAt.getTime();
      const rightValue = sort.field === 'DUE_DATE'
        ? right.dueDate?.getTime()
        : right.createdAt.getTime();

      if (leftValue === undefined && rightValue === undefined) {
        return 0;
      }
      if (leftValue === undefined) {
        return 1;
      }
      if (rightValue === undefined) {
        return -1;
      }

      return (leftValue - rightValue) * direction;
    };
  };
}
