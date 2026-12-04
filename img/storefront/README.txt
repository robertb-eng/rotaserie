Pictures for the Rotaserie Storefront page (storefront.html). The showroom reads its list from _src/strings.en.json,
pages.storefront.s.samples; each sample's "img" names its files here:

  <img>-laptop.webp       what the laptop shows: the sample at 1440 wide, its top 1980 px, shrunk to 1200 x 1650
  <img>-scroll.webp       what the phone shows as it scrolls: the sample at 390 wide (2x), its top 3.3 screens,
                          shrunk to 540 x 3856
  <img>-glow.webp         place-<img> shrunk to 48 x 30: the soft coloured light behind the first screen
  place-<img>.webp        a photo of its kind of place, 2000 x 1250 (16:10)
  place-<img>-1000.webp   the same photo, 1000 x 625

The first screen (Dec 4 2026): the -laptop, -scroll and -glow files are screenshots of the five samples as built
(preview banner included), taken with tools/mshot.py in the Storefront repo.

The three samples (Dec 3 2026): <img>.webp is a phone screenshot of the sample as built; place-<img> is the sample's
own second photo (the diner's flat-top, the garage's brake lathe, the panadería's baker's tray), with the same Unsplash
records as businesses/<slug>/photos/photos.json in the Storefront repo.

Nettleton and Wren, back on the page (Dec 3 2026): nettleton.webp and wren.webp are fresh phone screenshots of the
samples as built. The place photos (Unsplash License, checked: no faces, no logos or readable brand names):
  place-nettleton  a vintage barber chair on a hexagon-tile floor, by Ilia:
      https://unsplash.com/photos/vintage-barber-chair-in-a-room-with-artwork-e3T9DZ1g2Aw
      (cropped to the chair and floor; the posters above, with real people's faces, are left out)
  place-wren       rows of nail polish bottles with plain labels, by Maria Lupan:
      https://unsplash.com/photos/a-group-of-different-colored-bottles-jzC0pvbXdN8

Kept:
  lilac.webp, nettleton.webp, wren.webp   phone screenshots the home page shows
  diner.webp, basalt.webp, charola.webp   the earlier phone screenshots; no page uses them since Dec 4 2026
  robert-face.webp                        Robert's face, cut from img/founder.webp, for the text conversation
  spokane.webp, spokane-1000.webp         no page uses them since Dec 4 2026 (they were behind "Want to see yours?"). Unsplash License, by Kokia & Sawyer, located on
      Unsplash at Riverfront Park, Spokane, WA: https://unsplash.com/photos/a-view-of-a-bridge-with-a-building-in-the-background-yW33kaRW11k
      No faces, no readable logos.
