# RoomFlare

[Open the hosted demo](https://roomflare.vercel.app). RoomFlare is a class demo of a room rental site for Desa Ilmu, Kota Samarahan, near UNIMAS in Sarawak. Anyone can join, not only students. It has two parts:

- **Rooms** works like Mudah.my and iBilik. People post a room, a house or a sublet with photos. Everyone can browse and search, and anyone signed in can message the owner straight away.
- **People** is for finding a roommate or a tenant. You post about yourself as a roommate, a tenant or both. Others press "I want you as a roommate" or "I want you as a tenant". You say yes or no, and a chat opens after a yes.

RoomFlare never holds deposits.

## Current state

Visitors can browse without an account. Anyone can make an account on the **Account** page with any email.

- The sign-up rules are in `apps/api/src/features/accounts/rules.js`. The form and the server both use that file.
- Supabase's built-in email service sends about 2 emails an hour and only to the project's own team, so sign-up does not send a confirmation email. RoomFlare therefore does not check that an email belongs to the person.
- The made-up sample profiles sign in with a username and no email, such as `aina`. Behind the scenes the username stands for `aina@example.com`. Their password is not kept in this repository.
- Everyone who signs up is a `member`. An admin can only be made in the database: `update roomflare.profiles set role='admin' where id='...'`.
- An admin can delete any post and ban or unban any member, from the post's page or the **Users** page. A banned person cannot use their account, and their posts are hidden until the ban is removed.
- Other people see only the first word of a person's name. Only an admin sees full names.
- Photos are JPG, PNG or WebP, up to 1 MB each and 6 for each room. The browser makes them smaller first, which also removes hidden details such as the place. The server checks the first bytes of each file, and only the owner of a post can add or remove its photos. They are kept in the `roomflare.photos` table.
- People can also save rooms, ask for a viewing after messaging the owner, block someone in a chat and report a post.

## Development

Use Node.js 24 and `npm ci`. Copy `.env.example` to `.env`. Supply the Supabase transaction-pooler connection URL, project URL and anonymous key.

For a new project, run `supabase link --project-ref YOUR_REF`, then `supabase db push`. Run `npm run dev` and open the Vite URL. Express listens on port 3001. Deploy the root to Vercel using the supplied configuration.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the React frontend. |
| `npm test` | Run the fast local tests. |
| `npm run test:journey` | Walk through both parts on the running API as four temporary people, check who may do what, then remove them. Set `TEST_URL` to test a deployment that uses the same database. |

## Structure

React features live in `apps/web/src/features/`. Express features live in `apps/api/src/features/`. SQL migrations live in `supabase/`. `20261223000300_remove_matching.sql` must run after the site that uses Rooms and People is live. Room photographs are illustrative interiors from Unsplash.
