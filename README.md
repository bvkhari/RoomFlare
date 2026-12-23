# RoomFlare

[Open the hosted demo](https://roomflare.vercel.app). RoomFlare is a class demo of a student room rental and housemate matching site for Desa Ilmu, Kota Samarahan, near UNIMAS in Sarawak. It follows the group's business plan: students post a **Room Flare** (highest monthly rent, area, move-in date, who they want to live with and must-haves), other students post rooms, sublets or a spare place in their house, and a **match** means both sides agree to talk. RoomFlare never holds deposits.

## Current state

The demo students and sample posts were removed from the live database on 23 December 2026, so the site has no posts and no accounts. Visitors can open **Explore** and see "No posts yet". There is no sign-up form yet, so nobody can sign in. The plan is for students to sign up with their UNIMAS email and a 6-digit code.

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
