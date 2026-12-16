# Kalaatva Creatives — Website Starter

A responsive, motion-rich, editable portfolio website for Kalaatva Creatives. It includes a full-screen cream animated opening with the supplied logo, scroll-triggered logo dissolve, a custom cursor, animated brand sections and an in-browser portfolio editor. It is a static website: no paid platform, framework, database or build step is required.

## Open the website

1. Extract the ZIP file.
2. Open the `kalaatva-website` folder.
3. Double-click `index.html` to preview it in a browser.
4. For deployment, upload the **entire folder contents** to a static host such as Netlify, Cloudflare Pages or your hosting provider's public web folder.

For a local preview through a simple server, open a terminal in this folder and run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## What changed in the motion-led version

- Full-screen cream opening scene with the real Kalaatva logo, animated glow fields, drifting shapes, orbit lines and floating brand words.
- As the visitor scrolls, the opening logo lifts, scales down and softly dissolves. A thin page-progress line follows the scroll.
- Updated custom cursor on desktop, with a warm pinpoint, a delayed halo and contextual labels over interactive elements. Touch devices use their normal cursor behaviour.
- Moved **Why choose Kalaatva?** directly below the homepage hero so the studio difference is visible early, with six studio differentiators.
- Added an auto-advancing, swipeable **Selected Brand Worlds** carousel for Lyfcare, Nupanty, Veivita, Sunand and Rotech Healthcare. The typography-led product mockups are art-direction previews, not official supplied packshots or client-approved artwork.
- Added **Brands working for change** with three visual focus areas: care/wellness/hygiene, food/FMCG/lifestyle and new ideas/campaigns. These are focus areas, not claims about named clients.
- Added richer hover, reveal, floating, marquee and magnetic-button motion. A reduced-motion setting is respected for accessibility.

## Make it yours

### 1. Replace the contact email

Open `content.js` and change:

```js
contactEmail: "hello@yourdomain.com"
```

to your actual business email. The website's contact links will use this value.

### 2. Replace the demo projects with your own work

The six project images included here are original sample concept artworks, not representations of completed client work. Replace them with your approved portfolio images before launch.

- Put each new image in the `assets` folder. Use JPG, PNG, WEBP or SVG.
- Open `content.js` in VS Code, Notepad++ or another text editor.
- In the `projects` array, replace a project's title, category, year, description and image path.
- To add a new project, copy one project object, paste it as a new item in the array, and give it a unique `id`.
- Use one of these categories for the built-in filters: `Identity`, `Packaging`, `Campaigns`, `Digital`, `Print`, or `Strategy`.

Example:

```js
{
  id: "lyfcare-adult-pants",
  title: "Lyfcare — Adult Pants Packaging",
  category: "Packaging",
  year: "2026",
  description: "A packaging system designed for clear shelf communication and strong brand recognition.",
  image: "assets/lyfcare-adult-pants.jpg",
  tag: "PACKAGING DESIGN"
}
```

### 3. Edit the homepage brand slides

In `content.js`, edit the `brands` array to change the brand names, categories, headlines, descriptions and tags shown in the homepage carousel. The preview artwork uses editable CSS themes (`lyfcare`, `nupanty`, `veivita`, `sunand`, `rotech`). Replace these art-direction previews with approved brand artwork before the public launch if you have final packshots or campaign images.

### 4. Change your services

In the same `content.js` file, edit the `services` array. Each service has a title, description, image path and alt text. Keep the number and image path fields to retain the current layout.

### 5. Change images and logo

- Replace `assets/kalaatva-logo.webp` with your updated logo file, keeping the same filename, or update the image paths in `index.html` and the footer.
- Replace any of the SVG sample artworks in `assets` with your own image files. If you keep a filename, the site updates automatically.

## Built-in portfolio editor

Open the deployed or local website with `?edit=1` at the end of the URL, for example:

`http://localhost:8000/?edit=1`

The editor lets you add, edit and delete project entries, set categories and image paths, and download an updated `content.js` file.

Important: because this starter has no server/database, edits made in the browser are stored only in that browser's local storage. They do **not** automatically appear for visitors on other devices. To publish your changes:

1. Add your artwork image to `assets`.
2. Use the editor to make the project changes and click **Download updated content.js**.
3. Replace the old `content.js` in your website folder with the downloaded file.
4. Upload/redeploy the updated website folder.

The editor is a convenience tool, not a secure multi-user CMS. Do not treat its URL as a protected administrator login. For team editing from anywhere without redeploying, connect a hosted CMS such as Sanity, Directus or Supabase in a later phase.

## Main files

- `index.html` — page structure and content sections
- `styles.css` — colours, responsive layouts, animation and typography
- `script.js` — filters, project detail modal, mobile menu, cursor and editor behaviour
- `content.js` — editable project list, homepage brand slides, services and contact email
- `assets/` — logo and sample artwork illustrations

## Before launch checklist

- Replace all sample concept artwork and descriptions with work you have permission to publish.
- Replace the placeholder email address.
- Add your Instagram, LinkedIn and WhatsApp links if you want them in the footer/contact area.
- Test the site on a phone and desktop.
- Add a domain and connect it to your hosting provider.
- Consider adding a privacy notice and analytics only if you use tracking or collect visitor information.

## Design notes

The visual direction follows the supplied Kalaatva logo: warm ivory, vermilion, muted gold and charcoal, supported by an editorial serif and clean sans-serif typography. The site uses responsive layouts, an immersive opening scene, scroll-linked logo dissolve, parallax, a context-aware cursor, magnetic calls to action, moving type ribbons, project filtering and an accessible project detail overlay.
