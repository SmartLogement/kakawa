# Kakawa Family app

A private family app for the Kakawa (Woduba) family of Kakawa Street, Lagos Island:
member registration with a passport photo and declared parents, children, a family tree,
notices and meetings with phone alerts, a member list, a heritage page, English and Yorùbá.

## Pieces
- The app files at the top of this repository: the static web app (GitHub Pages, repo SmartLogement/kakawa, address https://smartlogement.github.io/kakawa/). `config.js` holds the Supabase address and its publishable key, which is public by design.
- `supabase/schema.sql`: tables, privacy rules (RLS) and functions. Already applied to the Supabase project "Kakawa Family" (ref eqfqeumqnewjnzptmuku, London). The later updates are at the end of the file.
- `supabase/update-spouses.sql`: husbands and wives. Paste once into Supabase > SQL Editor. The app hides the husband-or-wife buttons until it is in.
- `supabase/functions/notify/`: sends phone alerts. Deployed. It makes and keeps its own alert keys in a locked table.

## Privacy design (Nigeria Data Protection Act 2023 notes)
- Consent line on first registration; stored as `consent_at`.
- Nothing is visible until an admin approves. All reads go through `get_family()`, which hides children's year of birth and photo (under 18) from everyone except their parents and admins, and shows phone numbers only when the member chose to share.
- Parentage is what members declare. The app makes no biological or DNA claims. Questions and corrections go only to admins (`flags`).
- Members can change their details or leave (`delete_me`) at any time.
- Data is hosted in the UK (London). Under the NDPA, transfers abroad need an adequate level of protection or consent; the UK has a strong data protection law, and the consent line covers the app's purpose.
- The family should name an admin as the contact for data questions.

## Tests
`app.js` was tested end to end against a stand-in database (join, registration with children and photo, approval, notices, meetings and RSVPs, tree, corrections, members, heritage, Yorùbá, phone codes). The database privacy rules were tested on the live project with test accounts, then the test data was removed.
