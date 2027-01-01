# TicketTree

Groups support tickets into a topic tree by meaning. Add a ticket with an issue such as "invoice not received", and it lands under the closest topic already in the tree.

## Features

- Add tickets and see where each issue was placed, and why
- Explore an interactive topic tree with ticket counts
- Preview a stricter or looser similarity threshold with a slider
- Search topics and see their tickets and similarity scores

## Tech stack

TypeScript, Next.js, React, React Flow, PostgreSQL, pgvector, Prisma, Zod, Transformers.js, Vitest

## How it works

1. An issue that is already in the tree just gets the new ticket number.
2. A new issue is turned into 384 numbers (an embedding) by the all-MiniLM-L6-v2 AI model, which runs inside Node.js.
3. pgvector finds the closest existing topic by cosine similarity.
4. At 0.55 or above, the issue becomes a subtopic. Below that, it becomes a main topic.

## Run it

You need Node.js 22.12 or newer and a PostgreSQL database with pgvector.

1. Run `npm install`
2. Copy `.env.example` to `.env` and add your database address
3. Run `npm run db:migrate`
4. Run `npm run dev` and open http://localhost:3000

Run the tests with `npm test`.
