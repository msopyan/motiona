# 🎬 MotionStudio

A browser-based motion design application for creating UI animations, product interactions, and digital content.

## Quick Start

### Frontend Only (no backend needed)
Open `index.html` directly in any modern browser — it runs fully standalone.

### With Node.js Backend
```bash
npm install
npm start
# Server runs at http://localhost:3001
# Copy index.html into a /public folder
```

For development with auto-reload:
```bash
npm run dev
```

---

## Features

### Canvas & Layers
- Multi-layer canvas (rectangles, circles, text, buttons, cards)
- Layer visibility toggle and selection
- Real-time property editing (position, size, color, text, radius)

### Timeline & Keyframes
- Keyframe-based animation at 60fps
- Visual timeline with per-layer tracks
- Scrubable playhead with frame-accurate control
- Diamond keyframe markers on the timeline

### Animation
- 6 built-in easing functions: linear, easeIn, easeOut, easeInOut, spring, bounce
- 6 animation presets: fadeIn, slideUp, zoomIn, bounce, spin, pulse
- Per-property keyframe interpolation (opacity, x, y, scale, rotation)
- Play/pause with looping

### Export Formats (via API or frontend)
| Format | Use Case |
|--------|----------|
| CSS Keyframes | Vanilla HTML/CSS web projects |
| Framer Motion | React applications |
| Lottie JSON | Mobile apps (iOS/Android), complex web |
| GSAP Timeline | Advanced web animations |

---

## API Endpoints

```
GET    /api/health              - Health check
GET    /api/projects            - List all projects
POST   /api/projects            - Create a project
GET    /api/projects/:id        - Get project by ID
PUT    /api/projects/:id        - Update project
DELETE /api/projects/:id        - Delete project
GET    /api/templates           - List animation templates
POST   /api/templates/:id/apply - Create project from template
POST   /api/export/css          - Export to CSS keyframes
POST   /api/export/framer       - Export to Framer Motion
POST   /api/export/lottie       - Export to Lottie JSON
POST   /api/export/gsap         - Export to GSAP timeline
```

### Example: Save & Export
```javascript
// Save project
const res = await fetch('/api/projects', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'My Animation', layers, duration: 5, fps: 60 })
});

// Export as CSS
const css = await fetch('/api/export/css', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ layers, duration: 5, fps: 60 })
});
```

---

## Tech Stack
- **Frontend**: React 18 (CDN), vanilla CSS, no build step required
- **Backend**: Node.js + Express
- **Animation Engine**: Custom keyframe interpolator with 6 easing functions
- **Export**: CSS, Framer Motion, Lottie JSON, GSAP

## Extending
- Add database (MongoDB/PostgreSQL) to replace the in-memory store in `server.js`
- Add user authentication with JWT
- Add real video/GIF export with `puppeteer` + `ffmpeg`
- Add collaborative editing with WebSockets
