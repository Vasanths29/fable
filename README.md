# BEACON India — Landing Page Redesign

A concept redesign of [beacon-india.com](https://beacon-india.com/) as a modern, awwwards-style single-page site — dark editorial layout, big display typography, canvas wireframe hero, scroll-driven reveals, and animated counters. Built with zero dependencies: plain HTML, CSS, and vanilla JavaScript.

## About the company

BEACON (Best Engineering Aids & Consultancies Pvt. Ltd.), founded in 2001, is India's largest reseller of SOLIDWORKS & 3DEXPERIENCE Works — serving 4,500+ customers and 50,000+ trained engineers from 9 offices across 6 states.

## Highlights

- **Preloader** with counting intro and slide-away transition
- **Hero** with animated wireframe icosahedron + particle field on `<canvas>` (a nod to 3D CAD)
- **Photography** — free Unsplash imagery with scroll parallax, hover zoom, and a blueprint-styled fallback if an image ever fails to load
- **Custom cursor**, scroll progress bar, hide-on-scroll navigation, full-screen mobile menu, back-to-top button
- **Marquee** product ticker, partner strip, animated stat counters, hover-fill capability list
- **Auto-rotating testimonial slider** with dot navigation, **FAQ accordion**
- **Sections:** full-bleed image band, Products (SOLIDWORKS, 3DEXPERIENCE Works, Formlabs, SWOOD), Solutions, Process, Industries, Training & Support, Testimonials, Company, Resources, FAQ, all 9 office locations, and contact CTA
- Fully responsive, `prefers-reduced-motion` respected, no build step, no external JS

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
# → http://localhost:8080
```

## Structure

```
index.html      # all content & markup
css/style.css   # design system + animations
js/main.js      # canvas scenes + interactions
```

---

Content sourced from beacon-india.com. This is an unaffiliated design concept.
