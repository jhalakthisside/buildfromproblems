# BuildFromProblems API Documentation

Base URL: `http://localhost:5000/api`

All authenticated endpoints require: `Authorization: Bearer <token>`

---

## Auth

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login | No |
| POST | `/auth/refresh` | Refresh access token | No |
| POST | `/auth/logout` | Logout | Yes |
| GET | `/auth/me` | Get current user | Yes |

### POST /auth/register
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "displayName": "John Doe"
}
```

### POST /auth/login
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

## Posts

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/posts/feed` | Get feed (query: feed, category, search, page, limit) | Optional |
| GET | `/posts/:id` | Get post by ID | Optional |
| POST | `/posts` | Create post | Yes |
| PUT | `/posts/:id` | Update post | Yes (owner) |
| DELETE | `/posts/:id` | Delete post | Yes (owner/admin) |
| POST | `/posts/:id/vote` | Vote on post | Yes |
| POST | `/posts/:id/bookmark` | Toggle bookmark | Yes |
| GET | `/posts/bookmarks` | Get bookmarked posts | Yes |

### POST /posts
```json
{
  "title": "Problem title",
  "description": "Detailed description",
  "categoryId": "category_id",
  "difficultyLevel": "intermediate",
  "tags": ["react", "ai"],
  "techStackSuggestions": ["React", "Python"],
  "bounty": "$100"
}
```

### POST /posts/:id/vote
```json
{ "voteType": "upvote" }
```

---

## Comments

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/comments/:postId` | Get comments for post | No |
| POST | `/comments/:postId` | Create comment | Yes |
| PUT | `/comments/:id` | Update comment | Yes (owner) |
| DELETE | `/comments/:id` | Delete comment | Yes (owner/admin) |
| POST | `/comments/:id/vote` | Vote on comment | Yes |

### POST /comments/:postId
```json
{
  "content": "Great idea!",
  "parentId": "optional_parent_comment_id"
}
```

---

## Builds

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/builds/post/:postId` | Get builds for post | No |
| GET | `/builds/user/:userId` | Get builds by user | No |
| POST | `/builds` | Submit build | Yes |
| POST | `/builds/:id/vote` | Vote on build | Yes |
| DELETE | `/builds/:id` | Delete build | Yes (owner/admin) |

### POST /builds
```json
{
  "problemPostId": "post_id",
  "title": "My Solution",
  "description": "Built this to solve the problem",
  "githubUrl": "https://github.com/...",
  "liveDemoUrl": "https://...",
  "techStack": ["React", "Node.js"]
}
```

---

## Users

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/users/:username` | Get profile | No |
| GET | `/users/:username/posts` | Get user's posts | No |
| PUT | `/users/profile` | Update profile | Yes |
| POST | `/users/:userId/follow` | Toggle follow | Yes |
| GET | `/users/:userId/followers` | Get followers | No |
| GET | `/users/:userId/following` | Get following | No |

---

## Notifications

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/notifications` | Get notifications | Yes |
| GET | `/notifications/unread-count` | Get unread count | Yes |
| PATCH | `/notifications/:id/read` | Mark as read | Yes |
| PATCH | `/notifications/read-all` | Mark all as read | Yes |

---

## Categories

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/categories` | Get all categories | No |
| GET | `/categories/:slug` | Get by slug | No |

---

## Admin

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/admin/reports` | Create report | Yes |
| GET | `/admin/reports` | Get reports | Admin/Mod |
| PATCH | `/admin/reports/:id` | Resolve report | Admin/Mod |
| GET | `/admin/stats` | Get stats | Admin |
| POST | `/admin/users/:userId/ban` | Ban user | Admin |
| POST | `/admin/users/:userId/unban` | Unban user | Admin |

---

## Response Format

All responses follow:
```json
{
  "success": true,
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```
