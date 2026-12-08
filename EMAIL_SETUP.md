# Contact Form Setup for Vercel

This portfolio is built as a static Astro site. The contact form uses Formspree, so no Vercel server function or SMTP password is needed.

## Configure Formspree

1. Create a form at [Formspree](https://formspree.io/) and copy its form ID.
2. For local development, add this to `.env.local`:

   ```env
   VITE_FORMSPREE_ID=your_form_id
   ```

3. In Vercel, open **Project Settings → Environment Variables**. Add `VITE_FORMSPREE_ID` with that same form ID for the environments you deploy (Production and Preview).
4. Redeploy the project after saving the variable. Vite includes `VITE_` values in the built client, so this value is the public Formspree form ID only; never put passwords or private API keys in it.

If the form ID is not configured, the form opens a prefilled email draft to `julieannedelosreyes.work@gmail.com`. The visitor still needs to press **Send** in their email app.

## Vercel Deployment

Import the repository into Vercel and use the Astro defaults:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

The Astro config uses the domain root, so it does not include the old GitHub Pages `/myportfolio/` base path.
