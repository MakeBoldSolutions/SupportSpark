# SupportSpark API Surface

The site uses the ApiSpark member API at `https://makeboldspark.com/api/members/supportspark`. The contract is
`.knowledge/system/contracts/supportspark.yaml` in the ApiSpark repository, and ADR 0020 there explains the design. This page
lists what the site calls, all from `client/src/lib/api-client.ts`.

| Area | Calls |
| --- | --- |
| Account | `GET auth/user`; `POST auth/register`, `auth/login`, `auth/logout`, `auth/reset`, `account/password`, `account/delete` |
| Updates | `GET conversations`, `conversations/{id}`; `POST conversations`; `DELETE conversations/{id}` |
| Messages | `POST conversations/{id}/messages`; `DELETE` one message; `POST` its `report` |
| Pictures | `POST images`, then send the returned ids with the update or message |
| Supporters | `GET supporters`; `POST supporters/invite`; `PATCH supporters/{id}/status`; `DELETE supporters/{id}` |

## Behavior the Site Relies On

- The session is a cookie. Every call sends credentials, and only an allowed origin can use them.
- Registering does not sign anyone in: an administrator approves the account first.
- Inviting gives the same answer whether or not the address has an account.
- 401 means signed out. Other refusals carry a `message` to show to the person.

## Retired Server

`server/routes.ts` and `shared/routes.ts` describe an Express API that is not deployed.
