import { parse } from 'graphql';

export const typeDefs = parse(/* GraphQL */ `
  scalar DateTime

  """A task that belongs to a project."""
  type Task {
    """The task's unique identifier."""
    id: ID!

    """The identifier of the project this task belongs to."""
    projectId: ID!

    """The task's title."""
    title: String!

    """The task's optional description."""
    description: String

    """Labels embedded with the task."""
    labels: [String!]!

    """The task's current status."""
    status: TaskStatus!

    """The task's priority."""
    priority: TaskPriority!

    """The task's optional due date."""
    dueDate: DateTime

    """The time the task was created, represented as an ISO 8601 string."""
    createdAt: DateTime!
  }

  """The number of tasks in a project with a given status."""
  type TaskStatusCount {
    status: TaskStatus!
    count: Int!
  }

  """A page of tasks and information needed to request the next page."""
  type TaskConnection {
    nodes: [Task!]!
    pageInfo: PageInfo!
  }

  """Information about the current page in a connection."""
  type PageInfo {
    hasNextPage: Boolean!
    endCursor: String
  }

  """The lifecycle status of a task."""
  enum TaskStatus {
    """The task has not been started."""
    TODO

    """The task is currently being worked on."""
    IN_PROGRESS

    """The task has been completed."""
    DONE
  }

  """The relative importance of a task."""
  enum TaskPriority {
    """The task has low importance."""
    LOW

    """The task has normal importance."""
    MEDIUM

    """The task has high importance."""
    HIGH
  }

  """Filters applied when listing tasks."""
  input TaskFilters {
    """Only include tasks with this status."""
    status: TaskStatus

    """Only include tasks with this priority."""
    priority: TaskPriority

    """Only include tasks containing this label."""
    label: String
  }

  """Fields that tasks can be sorted by."""
  enum TaskSortField {
    DUE_DATE
    PRIORITY
    CREATED_AT
  }

  """Directions used when sorting tasks."""
  enum TaskSortDirection {
    ASC
    DESC
  }

  """Sorting options for task lists."""
  input TaskSort {
    field: TaskSortField!
    direction: TaskSortDirection! = ASC
  }

  """Fields required to create a task."""
  input CreateTaskInput {
    """The identifier of the project this task belongs to."""
    projectId: ID!

    """The task's title, up to 200 characters."""
    title: String!

    """The task's optional description, up to 1,000 characters."""
    description: String

    """Optional labels to store with the task."""
    labels: [String!]

    """The task's initial status."""
    status: TaskStatus!

    """The task's priority."""
    priority: TaskPriority!

    """The task's optional due date."""
    dueDate: DateTime
  }

  """Fields that can be changed on an existing task."""
  input UpdateTaskInput {
    """The replacement title for the task, up to 200 characters."""
    title: String

    """The replacement description for the task, up to 1,000 characters; null clears it."""
    description: String

    """Replacement labels for the task; an empty list clears them."""
    labels: [String!]

    """The replacement status for the task."""
    status: TaskStatus

    """The replacement priority for the task."""
    priority: TaskPriority

    """The replacement due date for the task; null clears it."""
    dueDate: DateTime
  }

  """Queries for reading tasks."""
  type Query {
    """Returns the tasks belonging to a project."""
    tasks(
      projectId: ID!,
      first: Int!,
      after: String,
      filters: TaskFilters,
      sort: TaskSort
    ): TaskConnection!

    """Returns the number of tasks in a project for each status."""
    taskCountsByStatus(projectId: ID!): [TaskStatusCount!]!

    """Returns a task by its identifier, or null if it does not exist."""
    task(id: ID!): Task
  }

  """Mutations for creating, updating, and deleting tasks."""
  type Mutation {
    """Creates a task and returns the created task."""
    createTask(input: CreateTaskInput!): Task!

    """Updates a task and returns it, or null if it does not exist."""
    updateTask(id: ID!, input: UpdateTaskInput!): Task

    """Deletes a task and returns whether it existed."""
    deleteTask(id: ID!): Boolean!
  }
`);
