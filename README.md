# Forma — Sunday Sofa prototype

A design prototype for **Forma**, a fictional direct-to-consumer sofa brand. It covers the path from the collection page through the product page, *See it in your space* and free swatches to checkout.

This is a concept prototype. Forma, the Sunday Sofa, its prices, delivery times and reviews are all fictional. Nothing can be bought.

## Run it locally

Requires Node 18 or later.

```bash
npm install
npm run dev
```

Open http://localhost:5173. To build for production:

```bash
npm run build
npx vite preview
```

The output is a static site in `dist/`. Routing uses URL hashes (`#/sofas/sunday`), so every page works when opened directly on any static host.

## Routes

| Route | Screen |
| --- | --- |
| `#/sofas` | Collection |
| `#/sofas/sunday` | Product page |
| `#/sofas/sunday/space` | See it in your space (photo try-on and AR) |
| `#/checkout` | Checkout |
| `/ar/view.html?fabric=oat` | Phone page that opens the AR model (opened by the QR code) |

## Fictional product assumptions

- **Widths:** 84" ($2,195, two seats), 96" ($2,495, three seats) and 108" ($2,895, three seats). All are 38" deep and 32" high, with a 25" deep, 18" high seat.
- **Fabrics:**

  | Fabric | Price | Lead time |
  | --- | --- | --- |
  | Oat performance linen | Included | 7–10 days |
  | Ivory textured weave | +$150 | 3–4 weeks |
  | Moss performance velvet | +$250 | 5–6 weeks |
  | Umber performance linen | Included | 7–10 days |

  Every 108" sofa is made to order and takes 6–8 weeks.
- **Policies:** white-glove delivery included, 30-day returns with a $149 pickup fee, and a lifetime frame warranty.

## What is simulated

- **Pricing, stock and delivery dates** come from fixed rules in `src/product.ts`. ZIP codes only adjust transit time; no real availability is checked.
- **Cart, checkout and swatch orders** are stored in the browser's `localStorage`. No payment is taken and no orders are sent. Use *Reset prototype state* in the footer to clear them.
- **Reviews** are illustrative, written for the prototype. Photos shown alongside reviews are styled product photography, not customer photos.
- **See it in your space:**
  - **Photos:** your photo stays in your browser and is never uploaded. Removing an existing sofa uses a simple in-browser fill that works best on plain walls and floors.
  - **Sample room:** uses a photo that was cleaned up in advance.
  - **Scale:** comes from a reference length the user sets, and does not correct for perspective.
- **AR** uses Apple AR Quick Look, so it only works on iPhone and iPad (Safari). The models are a 98" version of a similar sofa, in Moss, Ivory and a light neutral that stands in for Oat and Umber.
- **Product photos:** every photo shows the same 98" two-cushion sofa. Oat and Umber are digitally recoloured from a grey original.

## Project structure

```
src/
  product.ts        product data, pricing and delivery rules
  store.tsx         app state, routing and localStorage persistence
  reviews.ts        illustrative review content
  pages/            Collection, ProductPage, SeeInSpace, Checkout
  components/       gallery, configurator, fabric explorer, fit guide, reviews, dialogs, AR panel
  lib/removeObject.ts  in-browser sofa removal
public/
  photos/           product, room and collection photography
  ar/               AR models (.usdz) and the phone AR page
vercel.json         serves .usdz files with the content type iOS needs
```

Built with Vite, React 18, TypeScript and React Aria Components.

## Image and model credits

The product photography and AR models are third-party assets used here for prototyping only. They are not licensed for redistribution with this project.
