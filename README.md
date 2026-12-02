# RoomFlare

[Open the hosted demo](https://roomflare.vercel.app). RoomFlare is a classroom demo of a student room rental and housemate matching site for Desa Ilmu, Kota Samarahan, near UNIMAS in Sarawak. All people, verifications and deposits are fictional. The demo accounts share data across visitors.

## Marker walkthrough

1. Browse the six rooms. Filter by UNIMAS campus, distance, budget or room type. Choose **Demo sign in** and select **Aina · tenant**.
2. Open **Desa Ilmu Loft**, save the room, message its landlord and request a future viewing. Use the account button to switch to **Daniel · landlord**. Reply in **Inbox**, then confirm the appointment in **Viewings**. **My listings** also lets Daniel publish, edit or unpublish his rooms.
3. Switch to **Mei · reviewer**. Open **Review desk** and complete Aina’s mock viewing. Daniel starts with checked documents. Priya starts pending and can demonstrate the separate document check.
4. Switch back to Aina. Open **Desa Ilmu Loft** and simulate the RM500 deposit. Confirm move-in to release it. **Desa Ilmu Studio** also starts ready for this release demo.
5. Open **Terrace House Room**, simulate a deposit and report a mismatch. As Mei, uphold the dispute. Return as Aina to see the refunded status. Switch to **Amir · tenant** to see that Aina’s completed viewings do not unlock his bookings.

## Development

Use Node.js 24 and `npm ci`. Copy `.env.example` to `.env`. Supply the Supabase transaction-pooler connection URL, project URL, anonymous key and service-role key. The service-role key is used only by the local account seed. Production needs only the first three variables.

For a new project, run `supabase link --project-ref YOUR_REF`, `supabase db push --include-seed`, `npm run seed:accounts`, then `npm run reset:demo`. Run `npm run dev` and open the Vite URL. Express listens on port 3001. Deploy the root to Vercel using the supplied configuration.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the React frontend. |
| `npm test` | Run the fast local tests. |
| `npm run test:journey` | Exercise the running API with all five demo accounts and remove the temporary listings. Set `TEST_URL` to target a deployment using the same database. |
| `npm run reset:demo` | Restore the six seed listings, the two demo landlords’ check statuses and Aina’s saved rooms, conversations, viewings and bookings for seed listings 1–3. |

## Structure

React features live in `apps/web/src/features/`. Express features live in `apps/api/src/features/`. SQL migrations and sample rooms live in `supabase/`. Room photographs are illustrative interiors from Unsplash.
