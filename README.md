# RoomFlare

[Open the hosted demo](https://roomflare.vercel.app). RoomFlare is a class demo of a student room rental and housemate matching site for Desa Ilmu, Kota Samarahan, near UNIMAS in Sarawak. It follows the group's business plan: students post a **Room Flare** (highest monthly rent, area, move-in date, who they want to live with and must-haves), other students post rooms, allowed sublets or a spare place in their house, and a **match** means both sides agree to talk. RoomFlare never holds deposits. All people and rooms are made up, FlareBoost payments are pretend, and the demo accounts share data across visitors.

## Marker walkthrough

1. Browse the six posts. Filter by campus, distance, budget or kind of post. The boosted post shows first. Choose **Demo sign in** and select **Aina**.
2. Open **My Room Flare**. Aina wants up to RM300 near East Campus, non-smoking. Only two posts fit: the RM450 studio, the West Campus room and the male-only room are left out. Change her budget to see the list change.
3. Open **Matches**. Aina already matched with Daniel about **Terrace House Room** and they are chatting. She is still waiting for Priya about **Parkside Room**. On the terrace house page she can request a viewing, save the post or report it.
4. Switch to **Priya**. In **Matches**, accept Aina to open a chat. Try **Block** to close the chat, then unblock.
5. Switch to **Daniel**. In **My posts**, open **Students who fit** on **Palm Court Twin** and invite Amir. Try **FlareBoost** (pretend RM10, 7 days) and **Mark as filled**. Confirm Aina's viewing in **Viewings**.
6. Switch to **Mei · moderator**. Open **Reports** and hide or dismiss Amir's report about **Desa Ilmu Loft**.
7. Switch to **Amir** and accept Daniel's invite from the Palm Court Twin page or **Matches**.

The real plan has students sign up with their UNIMAS email and a 6-digit code. This demo uses ready-made accounts instead.

## Development

Use Node.js 24 and `npm ci`. Copy `.env.example` to `.env`. Supply the Supabase transaction-pooler connection URL, project URL, anonymous key and service-role key. The service-role key is used only by the local account seed. Production needs only the first three variables.

For a new project, run `supabase link --project-ref YOUR_REF`, `supabase db push --include-seed`, `npm run seed:accounts`, then `npm run reset:demo`. Run `npm run dev` and open the Vite URL. Express listens on port 3001. Deploy the root to Vercel using the supplied configuration.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the React frontend. |
| `npm test` | Run the fast local tests. |
| `npm run test:journey` | Exercise the running API with all five demo accounts (posts, Room Flare matching, interested/accept, invites, chat, viewings, blocking, FlareBoost, filled posts and reports), then remove the temporary posts. Set `TEST_URL` to target a deployment using the same database. |
| `npm run reset:demo` | Restore the six sample posts and the demo story: Aina's and Amir's Room Flares, Aina's match and chat with Daniel, her waiting request to Priya, Daniel's boost and Amir's report. |

## Structure

React features live in `apps/web/src/features/`. Express features live in `apps/api/src/features/`. SQL migrations and sample rooms live in `supabase/`. Room photographs are illustrative interiors from Unsplash.
