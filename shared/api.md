# Shared API Contract

Both apps use the same endpoints. No API keys required.

## Endpoints

| Purpose | URL |
|---|---|
| Post list | `GET https://jsonplaceholder.typicode.com/posts` |
| Post detail | `GET https://jsonplaceholder.typicode.com/posts/:id` |
| User detail | `GET https://jsonplaceholder.typicode.com/users/:id` |
| Image list (paged) | `GET https://picsum.photos/v2/list?page=:page&limit=100` |
| Image thumbnail | `https://picsum.photos/id/:id/200/200` |
| Image full | `https://picsum.photos/id/:id/800/600` |

## Models

### Post
```
{ id: number, userId: number, title: string, body: string }
```

### Photo
```
{ id: string, author: string, width: number, height: number, url: string, download_url: string }
```

## Usage per screen

| Screen | Endpoints used |
|---|---|
| SimpleAnimScreen | `/posts` |
| HeavyAnimScreen | `/posts` |
| ListScreen | `/picsum/v2/list`, `/posts` (titles) |
| NavigationScreen | `/posts`, `/posts/:id`, `/users/:id` |
