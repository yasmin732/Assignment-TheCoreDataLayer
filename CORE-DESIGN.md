# Umoja Community — Core Design Document

## 1. Purpose
Umoja Community is a REST API for creating user accounts, discovering communities, and recording membership. The backend is built with NestJS, MongoDB, and Mongoose.

## 2. Current scope
- Create and retrieve users.
- Create, list, search, and retrieve communities.
- Join a community.
- Automatically assign the community creator the `admin` membership role.
- Validate request bodies and MongoDB ObjectIds.
- Return HTTP 409 for duplicate unique values.

Authentication is intentionally not implemented in this iteration. Until sign-in is delivered next week, the acting user is supplied as `userId` in the request body. This is a temporary development contract and must be replaced by the authenticated user's ID from the request/session in the next iteration.

## 3. Data model

### User
- `_id`: MongoDB ObjectId.
- `fullName`: required string.
- `email`: required, lowercase, unique string.
- `profile`: embedded profile object with optional `bio`, `location`, and `avatarUrl`.
- `skills`: array of strings.
- `createdAt`, `updatedAt`: managed by Mongoose timestamps.

Passwords are deliberately excluded.

### Community
- `_id`: MongoDB ObjectId.
- `name`, `description`: required strings.
- `type`: `public`, `private`, `professional`, or `social`.
- `slug`: unique URL-friendly value generated from the community name.
- `createdBy`: ObjectId reference to User.
- `createdAt`, `updatedAt`: Mongoose timestamps.
- Text index: `name` and `description` to support text search.

### Membership
- `_id`: MongoDB ObjectId.
- `userId`: reference to User.
- `communityId`: reference to Community.
- `role`: `admin` or `member`.
- `status`: `active` or `left`.
- `createdAt`, `updatedAt`: Mongoose timestamps.
- Compound unique index `{ userId: 1, communityId: 1 }` prevents the same user being added twice to one community.

## 4. Relationships and rules
- One user can create many communities.
- A community can have many memberships.
- A user can have many memberships.
- Creating a community also creates a membership for its creator with role `admin`.
- Joining an existing community creates a membership with role `member`.
- Duplicate email, slug, or user/community membership keys return HTTP 409.

## 5. HTTP API
All routes use the `/api` prefix and JSON request/response bodies.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/users` | Create a user |
| GET | `/api/users/:id` | Retrieve a user |
| POST | `/api/communities` | Create a community; body includes temporary `userId` |
| GET | `/api/communities` | List communities; optional `?search=term` text search |
| GET | `/api/communities/:id` | Retrieve a community |
| POST | `/api/communities/:id/members` | Add a member; body is `{ "userId": "..." }` |

### Create user example
```json
{
  "fullName": "Amina Hassan",
  "email": "amina@example.com",
  "profile": {
    "bio": "Learning software engineering",
    "location": "Dadaab"
  },
  "skills": ["HTML", "CSS", "JavaScript"]
}
```

### Create community example
```json
{
  "name": "Dadaab Developers",
  "description": "A community for people learning software development.",
  "type": "professional",
  "userId": "507f1f77bcf86cd799439011"
}
```

### Join community example
```json
{
  "userId": "507f1f77bcf86cd799439011"
}
```

## 6. Validation and errors
- Global `ValidationPipe` strips no unknown fields silently: `whitelist` and `forbidNonWhitelisted` reject unexpected properties.
- DTOs validate all request bodies.
- `ParseObjectIdPipe` rejects malformed route IDs with HTTP 400.
- Missing users/communities return HTTP 404.
- MongoDB duplicate-key error code `11000` is translated to HTTP 409 Conflict.
- MongoDB connection string is configured through `MONGODB_URI`.

## 7. Architecture
Controllers handle HTTP routing and DTO input. Services contain business rules and database operations. Mongoose schemas define persistence and indexes. The API uses dependency injection through NestJS modules. The controller does not contain database logic.

## 8. Next iteration
When authentication is added, remove `userId` from create-community and join-community request DTOs. Obtain the acting user's ID from the authenticated request instead. Add authorization checks for admin-only operations. Consider a MongoDB transaction for creating a community and its initial admin membership so both writes succeed or fail together.
