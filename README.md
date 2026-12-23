# Amin's Chicken menu

The site behind the QR code on Amin's Chicken takeaway bags (Batroun, Lebanon). Plain files, no build step.

| File | What it is |
|---|---|
| `index.html`, `landing.js` | Landing page: choose a language, social links, customer sign-up |
| `en.html`, `ar.html` | The English and Arabic menus |
| `menu.js` | **All dishes, prices and settings. This is the file to edit.** |
| `app.js` | Draws the menu and runs the cart |
| `transition.js` | Smooth change between pages |
| `vendor/` | Leaflet 1.9.4, the map library for the location pin. Used when there is no Google Maps key |
| `style.css`, `logo.svg`, `photos/` | Look and images |
| `signup/Code.gs` | Google Apps Script that saves sign-ups to a Google Sheet, with setup steps |

## Edit the menu

Open `menu.js`. One change updates both languages. Each dish has:

- `en` and `ar`: the names. `descEn` and `descAr`: what's in it (optional)
- `price` in Lebanese pounds, or `prices: [["M", 450000], ["L", 600000]]` for sizes
- `no`: what can be removed. `extra`: what can be added
- `unit` such as `"1 kg"`, and `veg: true` (optional)

Prices come from the Google Sheet `Amins_Chicken_Menu` (Drive > Amin's). Change both together.
Hours are written in `index.html`, `en.html` and `ar.html`.

## Settings in menu.js

- `RATE`: Lebanese pounds per US dollar. Every dollar price follows it.
- `WHATSAPP`: the number that receives orders.
- `GOOGLE_MAPS_KEY`: turns on Google Maps for the location pin.
- `SOCIAL`: Instagram, TikTok and Facebook links. An empty one is hidden on the live site.
- `SIGNUP_URL`: where sign-ups are saved. While empty, they arrive as a WhatsApp message.
- `OPTIONS`: ingredients and the price of each extra. `null` means "we'll confirm".

Never put customer details in this repo. It is public.

## Hosting

Deployed on Vercel from this repo. Every push to `main` updates the live site,
so the QR code never needs reprinting.
