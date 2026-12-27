# SupportSpark Data Model

The Zod schemas in `shared/schema.ts` describe what the site receives. ApiSpark stores it in the SupportSpark database; the demo stores the same shapes in the browser.

## Core Entities

### User

Represents a registered person in the system, whether they act as a member or supporter.

Key attributes:

- `id`: string identifier.
- `email`: unique email address.
- The API never returns a password or its hash.
- `firstName`, `lastName`, `profileImageUrl`: optional profile data.
- `createdAt`, `updatedAt`: optional ISO timestamps.

### Conversation

Represents a member-owned update thread.

Key attributes:

- `id`: numeric conversation identifier.
- `memberId`: owner user id.
- `title`: conversation title.
- `createdAt`: ISO timestamp.
- `memberName`: optional denormalized display name.
- `data.messages`: threaded message tree for the conversation.

### Message

Represents either the initial update or a reply within a conversation.

Key attributes:

- `id`: string identifier.
- `authorId`: author user id.
- `authorName`: display name.
- `content`: markdown-capable message content.
- `timestamp`: ISO timestamp.
- `images`: optional image URLs.
- `replies`: optional recursive child messages.

### Supporter Relationship

Represents a connection between a member and a supporter.

Key attributes:

- `id`: numeric relationship identifier.
- `memberId`: user being supported.
- `supporterId`: invited user.
- `status`: `pending`, `accepted`, or `rejected`.
- `createdAt`: ISO timestamp.

## Storage

- ApiSpark owns the tables, migrations and backups. See ADR 0020 in its repository.
- The demo uses browser storage keys that start with `supportSpark_`.
- The files in `data/` belong to the retired Express server.

## Modeling Notes

- Message replies are recursive and returned inline with the conversation.
- Supporter relationships model access control between members and supporters.
- Support is one-way: accepting an invitation lets the supporter read the member's updates, not the reverse.