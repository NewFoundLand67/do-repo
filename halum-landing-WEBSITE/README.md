# Halum Landing Page

A stunning, SEO-optimized landing page for Halum - the AI-powered photo organization app.

## Features

- ✨ **Premium Design**: Dark mode default with optional light mode toggle
- 🎨 **Smooth Animations**: Floating logo and breathing orange halo effect
- 📱 **Fully Responsive**: Optimized for mobile, tablet, and desktop
- 🔍 **SEO Optimized**: Meta tags, semantic HTML, and fast performance
- 📧 **Google Sheets Integration**: Capture sign-ups directly to your spreadsheet
- ⚡ **Lightning Fast**: Built with Vite + React for optimal performance

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

The site will open at `http://localhost:5173` (or another port if 5173 is in use).

### 3. Build for Production

```bash
npm run build
```

The optimized site will be in the `dist/` folder, ready to deploy.

## Google Sheets Integration

To connect the sign-up form to your Google Sheets:

1. Follow the detailed instructions in `GOOGLE_SHEETS_SETUP.md`
2. Deploy the Google Apps Script as a web app
3. Update the URL in `src/components/SignUpCTA.tsx`

Your Google Sheets document:
https://docs.google.com/spreadsheets/d/1WpJmzqL6eNQmMeulzoNdd04SpkyVPQgkOaQTXVNUuq8/edit?gid=0#gid=0

## Deployment

### Option 1: Netlify (Recommended)

1. Push your code to GitHub
2. Connect your repo to Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy!

### Option 2: Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Framework preset: Vite
4. Deploy!

### Option 3: GitHub Pages

```bash
npm run build
# Deploy the dist/ folder to GitHub Pages
```

## Customization

### Colors

Edit `tailwind.config.js` to change the color scheme:

```javascript
colors: {
  primary: '#FF5C00',  // Orange
  success: '#0BDA51',  // Green
}
```

### Content

- **Hero**: Edit `src/components/Hero.tsx`
- **Features**: Edit `src/components/Features.tsx`
- **How It Works**: Edit `src/components/HowItWorks.tsx`
- **Sign-up CTA**: Edit `src/components/SignUpCTA.tsx`
- **Footer**: Edit `src/components/Footer.tsx`

### Logo

Replace `public/logo.png` with your own logo (recommended size: 512x512px).

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Font**: Space Grotesk (Google Fonts)

## SEO

The landing page includes:

- Optimized meta tags for search engines
- Open Graph tags for social media sharing
- Twitter Card tags
- Semantic HTML structure
- Fast loading times
- Mobile-friendly design

Target keywords: "photo organizing app", "AI photo organizer", "photo management software"

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Private - All rights reserved

## Support

For questions or issues, contact: [your-email@example.com]
