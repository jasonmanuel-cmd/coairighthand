# COAI Right Hand

Business succession and retirement preparation for owner-led companies in Bakersfield and Kern County.

The landing page, Owner-Away self-check, artwork, font, license and search metadata are in `public/`. There is no build step or server dependency. Open `public/index.html` locally or serve the folder with a static HTTP server.

Vercel deploys the `main` branch. Keep prices and FAQ answers in sync with the JSON-LD in `index.html`. When changing the primary address, update the absolute URLs in `index.html`, `robots.txt` and `sitemap.xml` together.

Before publishing, test the four checks, reset, FAQ and email links on desktop and mobile. The self-check runs in the browser and does not upload answers.
