### Embedding vs. Referencing

**Decision:** Use a combination of embedding and referencing.

- **Embed labels:** Labels are part of the Task domain and are managed by Task Service. They are stored directly within each task to avoid unnecessary complexity and additional service dependencies.
- **Reference projects:** Store only `projectId` in each task instead of embedding project information. Project Service owns project data and is the single source of truth.

**Reasoning:**

This approach respects service ownership and avoids unnecessary data duplication across services. Each service is responsible for its own domain data, while references are used to establish relationships between entities owned by different services.

When project information is required, Task Service can retrieve it from Project Service through the appropriate communication mechanism.