<<<<<<< HEAD
hi viggu
=======
# TASK: Create a Complete, Professional, Team-Wide README.md for the Entire Hackathon Project

You are working inside an existing collaborative hackathon project repository:

**Repository:** `HCL_Internal_Hackathon`

Your task is to thoroughly inspect the entire repository and create a complete, accurate, professional root-level `README.md` that documents the entire project, including frontend, backend, database, APIs, authentication, infrastructure, development workflow, collaboration standards and deployment.

This README will be the **single source of truth for every team member**. Developers working on frontend, backend, database and integration must all follow the same documented architecture, terminology, naming conventions and development standards.

## 1. FIRST: Inspect the Entire Existing Repository

Before writing anything, inspect:

- Complete folder and file structure.
- Frontend source code, components, pages, routes, hooks, services and configuration.
- Frontend package.json and all dependencies.
- Backend pom.xml and all Maven dependencies.
- All Java packages, classes, controllers, services, repositories, entities, DTOs and configurations.
- Application YAML configuration files and profiles.
- Database migrations and SQL scripts.
- Dockerfile and docker-compose.yml.
- Environment variable examples.
- Existing project documentation.
- Existing tests and test configuration.
- Git-related configuration and ignore files.

Do not assume that a feature is implemented simply because a dependency or configuration file exists.

Identify the actual implementation status of every major feature.

Classify features as:

1. Implemented and verified.
2. Implemented but not verified.
3. Configured but not fully implemented.
4. Planned / yet to be implemented.

Never document planned features as completed features.

## 2. Project Technology Stack

Use the following as the expected project technology stack, but verify actual versions and implementation from the repository.

### Frontend

- React.js
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack Query
- Zustand
- HTML5
- CSS3
- JavaScript / TypeScript

### Backend

- Java 21
- Spring Boot
- Spring Security
- JWT Authentication
- Access Tokens and Refresh Tokens
- Spring Data JPA
- Hibernate
- RESTful APIs
- Redis
- WebSocket
- Swagger / OpenAPI

### Database

- PostgreSQL
- Flyway Database Migration
- Hibernate ORM

### DevOps and Development Tools

- Docker
- Docker Compose
- Git
- GitHub
- GitHub Actions (only if actually configured)
- Maven
- Postman (if used)
- Swagger UI

If any actual implementation differs from this expected stack, document the actual implementation and clearly mention the difference.

Do not silently introduce alternative frameworks or technologies.

## 3. Project Overview

Write a professional project introduction explaining:

- What the application does.
- The problem it solves.
- Its objectives.
- Its target users.
- Main application workflows.
- Major features.
- How frontend, backend and database communicate.

Derive the description from the actual project implementation and existing source code.

Do not invent the project purpose or business features.

## 4. Complete Project Architecture

Document the complete architecture.

Include:

- Frontend architecture.
- Backend architecture.
- Database architecture.
- Authentication architecture.
- API communication.
- External services and integrations.
- Docker and deployment architecture.

Create a clear Mermaid architecture diagram showing the actual components and their communication.

Also include a Mermaid authentication flow diagram if authentication is implemented.

Use consistent component names throughout the README.

## 5. Complete Folder Structure

Document the actual project folder structure.

Include important directories and files from both frontend and backend.

Example starting structure:

HCL_Internal_Hackathon/
│
├── Frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   └── test/
│   ├── pom.xml
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── ...
│
├── Readme.md
└── ...

This is only an example. Inspect the actual repository and document its real structure.

Explain the responsibility of each important folder.

## 6. Frontend Documentation

Document:

- Frontend technology stack and versions.
- Application entry point.
- Pages and routing.
- Component architecture.
- Shared/reusable components.
- State management.
- API service layer.
- TanStack Query usage.
- Zustand usage.
- Form handling and validation.
- UI styling and design system.
- Error and loading states.
- Environment configuration.

Explain how the frontend communicates with the Spring Boot backend.

Provide exact installation and execution commands based on the actual package manager and package.json.

Include the correct frontend URL and backend API base URL only when verified.

## 7. Backend Documentation

Document the actual Spring Boot backend architecture.

Explain the responsibility of each package:

- config
- controller
- dto
- entity
- exception
- repository
- security
- service
- util

Inspect the actual Java files and explain their responsibilities.

Document:

- Application entry point.
- REST controllers.
- Request and response DTOs.
- Entity relationships.
- Repository layer.
- Business logic.
- Exception handling.
- Security configuration.
- JWT implementation.
- Refresh token implementation.
- Rate limiting, if implemented.
- CORS configuration.
- Redis configuration.
- WebSocket configuration.
- OpenAPI configuration.

Document the actual API endpoints, HTTP methods, request formats, response formats and authentication requirements.

Do not invent API endpoints.

## 8. Database Documentation

Inspect all entities and SQL migrations.

Document:

- Database name and configuration.
- Tables.
- Columns and data types.
- Primary keys.
- Foreign keys.
- Unique constraints.
- Indexes.
- Relationships.
- Entity-to-table mappings.
- Migration strategy using Flyway.

Create an accurate Mermaid ER diagram based on the actual database schema.

Explain how database migrations work and how developers should introduce new migrations.

Establish a consistent naming convention for:

- Tables.
- Columns.
- Primary keys.
- Foreign keys.
- Entity classes.
- Repository interfaces.
- Migration files.

Do not change the existing database schema while documenting it.

## 9. API Documentation and Integration

Create a central API documentation section.

For every implemented endpoint, document:

| Field | Description |
|---|---|
| Method | HTTP method |
| Endpoint | Exact API URL |
| Purpose | Endpoint responsibility |
| Authentication | Required or not |
| Request | Request body or parameters |
| Response | Expected response |
| Status codes | Relevant HTTP status codes |

Document the API integration process for frontend developers.

Explain:

- How to configure the API base URL.
- How to send authentication tokens.
- How to handle expired access tokens.
- How refresh tokens work, if implemented.
- How to handle API errors.
- How to handle loading states.
- How to maintain consistent API response structures.

If an API is incomplete, label it clearly.

## 10. Authentication and Security

Document the actual authentication implementation.

Include:

- User registration.
- User login.
- JWT generation.
- Access token validation.
- Refresh token flow.
- Logout and token invalidation, if implemented.
- Password hashing.
- Spring Security filter chain.
- Authorization and role management.
- CORS.
- Rate limiting.
- Secure environment variable management.

Explain the authentication flow step by step.

Never include actual secrets, passwords, tokens or private keys.

## 11. Environment Variables and Configuration

Inspect all configuration files.

Create a complete environment-variable reference table:

| Variable | Purpose | Required | Example |
|---|---|---|---|

Include only variables actually used by the project.

Explain:

- Frontend environment configuration.
- Backend environment configuration.
- PostgreSQL configuration.
- Redis configuration.
- JWT configuration.
- Docker environment configuration.
- Development and production profiles.

Use placeholders for secrets.

Never expose actual .env contents.

Clearly distinguish frontend environment variables from backend environment variables.

## 12. Local Development Setup

Write exact, step-by-step setup instructions for a new developer who has just cloned the repository.

Include prerequisites and required versions.

Document:

1. Clone the repository.
2. Configure environment variables.
3. Start PostgreSQL.
4. Start Redis if required.
5. Run database migrations.
6. Start the Spring Boot backend.
7. Install frontend dependencies.
8. Start the frontend.
9. Verify the application.
10. Access API documentation.

Provide exact PowerShell commands for Windows developers.

Also provide Linux/macOS commands where appropriate.

Do not use commands that assume a tool or script exists unless you verify it.

## 13. Docker and Deployment

Inspect Dockerfile and docker-compose.yml.

Document:

- Available services.
- Container names.
- Ports.
- Networks.
- Volumes.
- Environment variables.
- Database persistence.
- Startup dependencies.
- Health checks, if configured.

Provide correct Docker build and run commands.

Document deployment requirements and distinguish implemented deployment configuration from future deployment work.

## 14. Team Collaboration and Git Workflow

This is a collaborative hackathon project. Establish a clear and consistent Git workflow.

Document:

- Repository structure.
- Main branch purpose.
- Feature branch strategy.
- Pull request process.
- Code review expectations.
- Merge conflict handling.
- Commit message conventions.

Recommended branch naming:

- feature/frontend-...
- feature/backend-...
- feature/database-...
- fix/...
- docs/...

Recommended commit message examples:

- feat(frontend): add login page
- feat(backend): implement user registration
- feat(database): add user migration
- fix(backend): resolve authentication error
- docs: update project documentation

Do not assume all team members have permission to push directly to master.

Recommend feature branches and pull requests to protect the main branch.

## 15. Strict Naming Conventions

Create a central naming convention table that all developers must follow.

Include:

### Frontend

- React components: PascalCase.
- Hooks: camelCase with use prefix.
- Variables and functions: camelCase.
- Constants: UPPER_SNAKE_CASE where appropriate.
- TypeScript interfaces and types: PascalCase.
- CSS classes: consistent Tailwind utility usage.
- API service functions: consistent camelCase.

### Backend

- Packages: lowercase.
- Classes: PascalCase.
- Methods: camelCase.
- Variables: camelCase.
- Constants: UPPER_SNAKE_CASE.
- Repository interfaces: EntityNameRepository.
- Service classes: EntityNameService.
- Controller classes: EntityNameController.
- DTOs: meaningful Request/Response suffixes.
- Database tables and columns: consistent snake_case.

### Database

- Tables: snake_case.
- Columns: snake_case.
- Primary keys and foreign keys: consistent descriptive names.
- Flyway migrations: V<number>__description.sql.

Make sure these conventions match the existing project wherever possible.

If existing naming differs, document the current convention and recommend a migration strategy rather than renaming files or classes automatically.

## 16. Coding Standards and Integration Rules

Create clear rules for the entire team.

Include:

- Separation of frontend and backend responsibilities.
- Reusable component practices.
- Service-layer business logic.
- DTO usage.
- Validation.
- Exception handling.
- API response consistency.
- Database migration discipline.
- Environment variable security.
- Code formatting.
- Testing expectations.
- Avoiding duplicate implementations.
- Avoiding hardcoded API URLs.
- Avoiding direct database access from controllers.
- Maintaining backward-compatible API changes where possible.

Define how frontend and backend developers should coordinate when changing API contracts.

## 17. Testing

Document the actual testing setup.

Include:

- Frontend testing tools, if present.
- Backend unit tests.
- Integration tests.
- Authentication tests.
- Repository tests.
- API testing.
- Database migration verification.

Provide exact test commands based on the repository configuration.

Clearly label missing test coverage as future work.

## 18. Troubleshooting

Include common issues and solutions for:

- Frontend dependency installation.
- Vite startup.
- Backend startup.
- Java version mismatch.
- Maven build errors.
- PostgreSQL connection failures.
- Redis connection failures.
- Flyway migration failures.
- CORS errors.
- JWT authentication failures.
- Port conflicts.
- Docker issues.
- Git merge conflicts.

Only provide solutions relevant to the actual stack.

## 19. Project Status and Future Enhancements

Add an implementation-status section.

Separate:

- Completed features.
- In-progress features.
- Pending features.
- Known limitations.
- Future enhancements.

Derive this from actual source code and repository state.

Do not claim a feature is complete without evidence.

## 20. Final README Quality Requirements

The final README must:

- Be comprehensive and professionally structured.
- Use consistent terminology throughout.
- Include a table of contents.
- Use meaningful Markdown headings.
- Include Mermaid diagrams.
- Include useful tables.
- Include copy-paste-ready setup commands.
- Include actual folder structures.
- Explain frontend/backend/database integration.
- Be understandable to new team members.
- Avoid duplicate or contradictory instructions.
- Avoid invented features, endpoints, tables and configurations.
- Avoid exposing secrets.
- Use the same technology names and naming conventions throughout.

## IMPORTANT: STRICT EXECUTION RULES

1. Inspect the existing repository before writing.
2. Do not modify frontend source code.
3. Do not modify backend source code.
4. Do not modify database migrations.
5. Do not modify application configurations.
6. Do not install or update dependencies.
7. Do not create fake APIs or database tables.
8. Do not change the existing architecture.
9. Do not delete existing files.
10. Do not commit or push anything to GitHub.
11. Only create or update the root-level README file.
12. Preserve the existing repository structure.

If information is missing, explicitly state that it needs confirmation from the team instead of guessing.

### FINAL DELIVERABLE

Create:

`HCL_Internal_Hackathon/Readme.md`

If a root README already exists, update that file instead of creating a duplicate README with a different filename.

After completing the task, provide:

1. Confirmation that the README was created.
2. Summary of all sections documented.
3. Any missing information that requires team confirmation.
4. Any inconsistencies discovered between frontend, backend and database.
5. Confirmation that no application source code or configuration was modified.

The final result should be a single comprehensive project README that every team member can follow as the official project documentation.
>>>>>>> upstream/master
