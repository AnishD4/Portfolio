# Atharv Amey Dhore - Portfolio

A modern, production-ready personal portfolio website built with Next.js, React, TypeScript, and Tailwind CSS.

## Features

- 🫧 **Liquid glass UI**: a dependency-free `LiquidGlass` component (SVG displacement refraction with rainbow fringing) on the nav, buttons, modals and the project-filter lens. Safari and Firefox get frosted glass instead.
- 🌀 **Scroll-reactive spiral background**: a custom WebGL shader whose logarithmic spiral winds as you scroll, tightens into a vortex when you scroll fast, and drifts color section by section. It renders at half resolution, adds reeded glass over the hero, and uses dither and grain to avoid banding.
- 🎢 **Scroll choreography**:
  - The Projects gallery pins and slides sideways with 3D card tilt.
  - Achievements sit on a cylinder carousel that rotates with scroll.
  - About text lights up word by word as you read.
  - Glass bubbles orbit on a spiral; headings and images move with parallax; sections unmask with clip-path reveals.
- ✨ **Interaction**: a fluid-ink cursor, letters of the name that scatter from the cursor, glass droplets with gravity on empty clicks, magnetic buttons, spotlight card borders, and decode/scramble and shimmer text.
- 🧊 **3D hero**: a React Three Fiber glass knot that corkscrews away as you scroll.
- 🔊 **UI sounds**: CC0 sounds from [UI SFX](https://uisfx.com). Off by default; the header toggle turns them on.
- 🔎 **SEO**:
  - Unique titles, descriptions and canonicals; one H1 per page; a generated Open Graph and Twitter image.
  - Person, Organization, WebSite and Breadcrumb structured data, plus visible breadcrumbs.
  - `robots.txt`, `sitemap.xml`, a custom 404 page, 301 short links (`/resume`, `/linkedin`, `/github`, `/contact`, …) and a privacy policy.
  - Optional Google Analytics 4 and Search Console verification.
- ✉️ **Working contact form**: `/api/contact` with validation, a honeypot and rate limiting. It sends through Resend, or falls back to FormSubmit.
- ♿ **Accessibility**: `prefers-reduced-motion` turns off every effect, there's a skip link, focus rings throughout, and animated text is still read correctly by screen readers.

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **3D / shaders**: three.js, React Three Fiber 9, drei 10, a hand-written GLSL background, @paper-design/shaders-react (liquid-metal logo)
- **Motion**: framer-motion, Lenis
- **Type**: Clash Display and Satoshi ([Fontshare](https://www.fontshare.com), ITF Free Font License), JetBrains Mono

## Environment variables

Copy `.env.example` to `.env.local`. Everything is optional:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical domain, used for canonicals, the sitemap and Open Graph |
| `RESEND_API_KEY` / `CONTACT_FROM` / `CONTACT_TO` | Contact-form delivery. Without a Resend key, FormSubmit is used and the first message sends a one-time activation email to `CONTACT_TO` |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID (`G-…`) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console HTML-tag verification value |

## Fonts

The Fontshare license allows self-hosting but **forbids redistributing the font files**. They are therefore gitignored and downloaded by `scripts/fetch-fonts.mjs`, which runs automatically before `dev` and `build`.

## Credits

- UI sounds: [UI SFX](https://uisfx.com) by Romain Simon, CC0. See `public/sounds/CREDITS.txt`.
- Fluid solver adapted from [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) (MIT).
- Liquid-glass technique informed by [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react) (MIT), [shuding/liquid-glass](https://github.com/shuding/liquid-glass) (MIT) and [kube.io](https://kube.io/blog/liquid-glass-css-svg/).
- Text-effect patterns inspired by [Spell UI](https://github.com/xxtomm/spell-ui) (MIT). The implementations here are original.
- [Paper Shaders](https://github.com/paper-design/shaders) (Apache-2.0)

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/AnishD4/portfolio.git
cd portfolio
```

2. Install dependencies:
```bash
npm install
```

3. Add your profile image:
   - Place your profile photo at `public/anish.png`
   - Ensure `public/favicon.ico` exists

4. Set up environment variables (optional for local dev):
```bash
# Create .env.local file
ADMIN_PASSWORD=your-secure-admin-password
KV_URL=your-vercel-kv-url
KV_REST_API_URL=your-vercel-kv-rest-api-url
KV_REST_API_TOKEN=your-vercel-kv-rest-api-token
KV_REST_API_READ_ONLY_TOKEN=your-vercel-kv-read-only-token
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Deploying to Vercel

1. Push your code to GitHub/GitLab/Bitbucket

2. Import the project in [Vercel](https://vercel.com/new)

3. Add the environment variables in Vercel project settings:
   - Go to Settings → Environment Variables
   - Add `ADMIN_PASSWORD` with a strong password
   - Set up Vercel KV:
     - Go to Storage → Create Database → KV
     - The KV environment variables will be automatically added

4. Deploy! Vercel will automatically build and deploy your site.

## Project Structure

```
├── app/
│   ├── admin/
│   │   └── guestbook/
│   │       └── page.tsx       # Admin guestbook page
│   ├── api/
│   │   ├── admin/
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   └── guestbook/
│   │   │       ├── route.ts
│   │   │       └── download/route.ts
│   │   └── guestbook/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   ├── sections/
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── Education.tsx
│   │   ├── Skills.tsx
│   │   ├── Experience.tsx
│   │   ├── Projects.tsx
│   │   ├── Activities.tsx
│   │   ├── Honors.tsx
│   │   └── Contact.tsx
│   ├── ThemeProvider.tsx
│   └── ui/
│       └── Fireworks.tsx
├── public/
│   ├── anish.png              # Profile photo
│   └── favicon.ico
├── tailwind.config.ts
└── package.json
```

## Admin Dashboard

Access the admin dashboard at `/admin/guestbook`:

1. Enter the `ADMIN_PASSWORD` to log in
2. View all guestbook submissions (name, email, message, date, IP)
3. Download all entries as CSV

## Guestbook Features

- **Rate Limiting**: 5 submissions per IP per hour
- **Honeypot Field**: Hidden field to catch bots
- **Server-side Validation**: Name (1-50 chars), valid email, message (max 500 chars)
- **Privacy**: Emails and IPs are not publicly displayed

## Accessibility

- Keyboard navigation for all interactive elements
- ARIA labels for buttons and navigation
- `prefers-reduced-motion` support (disables fireworks animation)
- Semantic HTML structure
- Good color contrast in both light and dark modes

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## License

MIT License - feel free to use this as a template for your own portfolio!

## Author

**Atharv Amey Dhore**
- Email: anish.dhore@gmail.com
- LinkedIn: [atharv-dhore](https://www.linkedin.com/in/atharv-dhore/)
- GitHub: [@AnishD4](https://github.com/AnishD4)

