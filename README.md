# NOMADS Café Website

Website for **NOMADS Café** — Jacinto St., Barangay 3, Hinigaran, Negros Occidental.
A static multi-page site served by a small Express server, with a contact/inquiry form that forwards to a webhook.

## Pages

| Page | File |
| --- | --- |
| Home | `public/index.html` |
| Menu | `public/menu.html` |
| Gallery | `public/gallery.html` |
| Location | `public/location.html` |
| Our Story | `public/story.html` |
| Contact / Bulk & Pre-orders | `public/contact.html` |

## Requirements

- Node.js 18 or newer

## Getting started

```bash
npm install
cp .env.example .env     # then edit the values
npm start
```

Open http://localhost:3000 (or the `PORT` you set).

### Environment variables

| Variable | Description |
| --- | --- |
| `PORT` | Port to run on. Defaults to `3000`. |
| `WEBHOOK_URL` | Where inquiry form submissions are sent (e.g. a Discord/Slack-style webhook). If empty, the form returns a "could not send" message and asks visitors to use Facebook instead. |

## Project structure

```
nomads/
├── server.js              Express server + POST /api/inquiry
├── package.json
├── .env.example
└── public/
    ├── *.html             Site pages
    ├── css/               style.css, gallery3d.css
    ├── js/                main.js (menu, filters, form), hero/footer scene scripts
    ├── data/menu.json     Menu items (see below)
    └── images/            Logos, hero scenes, gallery/ and menu/ photos
```

## Updating the menu

All menu items live in `public/data/menu.json`. The menu page loads it automatically — no code changes needed to add, edit or remove items.

Each item looks like this:

```json
{
  "id": "classic-cheeseburger",
  "category": "Burgers & Fries",
  "name": "Classic Cheeseburger",
  "price": 185,
  "price_tbd": false,
  "description": "Comes with free fries & garlic mayo. ...",
  "tag": "Best Seller",
  "image": "images/menu/classic-cheeseburger.webp"
}
```

| Field | Notes |
| --- | --- |
| `id` | Unique, lowercase, hyphenated. |
| `category` | Items with the same category are grouped in the category filter. |
| `name`, `description` | Shown on the item card. |
| `price` | A number (shown as ₱). Use a string such as `"₱80–₱140"` for a price range. |
| `price_tbd` | `true` shows "Ask in-store" when there is no price. |
| `tag` | Optional. `"Best Seller"` shows the yellow badge and includes the item in the **Best sellers only** filter. `"New"` shows the "New!" badge. |
| `image` | Optional. Path relative to `public/`. Items without an image show as text-only cards. |

Menu filters available on the page: search, category, price range, best sellers only, with photo only, and sorting.

A ₱15 takeout fee applies to food orders, and ₱15 extra for spicy OG Sriracha on burgers (noted on the menu page).

## Images

- Menu photos: `public/images/menu/` (`.webp`)
- Gallery photos: `public/images/gallery/` (`.webp`)
- Navigation logo: `public/images/logo-nav.png` (matches the favicon emblem)
- Favicons and app icons: `public/favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`

## Deployment notes

- Pages, CSS, JS and JSON are served with `no-cache` so menu and content updates show up right away; images and fonts are cached for 30 days.
- Gzip compression is enabled automatically when the `compression` package is installed.
- Customer details submitted through the form are only sent to `WEBHOOK_URL` and are never logged.

## Credits

Pastries by Bappy Co. ([@itsbappyco](https://www.instagram.com/itsbappyco/)).