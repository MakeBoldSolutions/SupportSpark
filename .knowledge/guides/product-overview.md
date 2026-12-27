# SupportSpark Product Overview

SupportSpark is a private support-network application for people who need to keep trusted supporters informed during difficult periods without managing many separate conversations.

## Product Goal

Give one person a calm place to post updates once and let approved supporters follow along and respond in context.

## Primary Roles

| Role | Description | Primary Goals |
| --- | --- | --- |
| Member | Person sharing a journey or life update | Create conversations, post updates, invite supporters, read replies |
| Supporter | Trusted person following someone else's journey | Accept invitations, read updates, reply with encouragement |
| Visitor | Unauthenticated user exploring the product | Learn the purpose, ask for an account, or try the demo |
| Demo User | Made-up person in the visitor's browser | Explore the product without an account |
| Administrator | Works in the Make Bold Spark CMS | Approve or block accounts, create reset codes, resolve reports |

## Current Product Capabilities

### Public Experience

- Marketing-style home page with product framing and rotating quotes.
- One page to ask for an account, sign in, or use a password reset code.
- Demo with made-up member and supporter experiences.
- Privacy notice.

### Member Experience

- Create a conversation with an initial update.
- View personal conversations on the dashboard.
- Upload images to conversation messages.
- Invite supporters by email.
- Review and remove supporters, and withdraw invitations.
- Delete updates and replies, change the password, delete the account.

### Supporter Experience

- View followed conversations after invitation acceptance.
- Read conversation history.
- Reply with threaded support messages.
- Accept or decline invitations, and stop following someone.
- Report a message.

## Experience Boundaries

- An administrator approves every account.
- The site sends no email. Someone who is invited sees the invitation when they sign in with that address, so the member has to tell them.
- Routing is hash-based in the client to support static preview hosting.
- ApiSpark keeps members' data in a database of its own. The demo stays in the browser.

## Core User Journeys

1. A visitor lands on the home page, understands the product, and chooses sign-in or demo mode.
2. A new member asks for an account, signs in once it is approved, and posts an initial update.
3. A member invites a supporter by email address, and tells them.
4. A supporter accepts the invitation and reads the member's updates.
5. The member and their supporters add messages. Only the member can add pictures.

## Supporting Documents

- See `architecture.md` for system design.
- See `site-map.md` for route and page ownership.
- See `api-surface.md` for the API calls the site makes.
- See `data-model.md` for entities and storage layout.