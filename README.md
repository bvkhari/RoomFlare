# RoomFlare

[Open the hosted demo](https://roomflare.vercel.app). RoomFlare is a class demo of a room rental and housemate matching site for Desa Ilmu, Kota Samarahan, near UNIMAS in Sarawak. Anyone can join, not only students. People post a **Room Flare** (highest monthly rent, area, move-in date, who they want to live with and must-haves), other people post rooms, sublets or a spare place in their house, and a **match** means both sides agree to talk. RoomFlare never holds deposits.

## Current state

The demo accounts and sample posts were removed from the live database on 23 December 2026. Anyone can now make an account on the **Account** page with any email, then look for a room or post one. Visitors can browse without an account.

- The sign-up rules are in `apps/api/src/features/accounts/rules.js`. The form and the server both use that file.
- Supabase's built-in email service sends about 2 emails an hour and only to the project's own team, so sign-up does not send a confirmation email. RoomFlare therefore does not check that an email belongs to the person.
- The made-up sample profiles sign in with a username and no email, such as `aina`. Behind the scenes the username stands for `aina@example.com`. Their password is not kept in this repository.
- Everyone who signs up is a `member`. A moderator can only be made in the database: `update roomflare.profiles set role='moderator' where id='...'`.
- Strangers see only the first word of a person's name. The full name shows in a chat, after both sides agree to talk.

## Development

Use Node.js 24 and `npm ci`. Copy `.env.example` to `.env`. Supply the Supabase transaction-pooler connection URL, project URL, anonymous key and service-role key. The service-role key is used only by the sample account script. Production needs only the first three variables.

For a new project, run `supabase link --project-ref YOUR_REF`, then `supabase db push`. Run `npm run dev` and open the Vite URL. Express listens on port 3001. Deploy the root to Vercel using the supplied configuration.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the React frontend. |
| `npm test` | Run the fast local tests. |
| `npm run test:journey` | Needs the sample data below. Exercise the running API with all five demo accounts (posts, Room Flare matching, interested/accept, invites, chat, viewings, blocking, filled posts and reports), then remove the temporary posts. Set `TEST_URL` to target a deployment using the same database. |
| `npm run seed:accounts` | Create the five sample accounts. Use a test project, not the live one. |
| `npm run reset:demo` | Run after `seed:accounts`. Restore the six sample posts and the demo story: Aina's and Amir's Room Flares, Aina's match and chat with Daniel, her waiting request to Priya and Amir's report. |

## Structure

React features live in `apps/web/src/features/`. Express features live in `apps/api/src/features/`. SQL migrations and sample rooms live in `supabase/`. Room photographs are illustrative interiors from Unsplash.
