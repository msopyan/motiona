// MotionStudio — Node.js Backend Server
// Run: npm install && node server.js

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── IN-MEMORY STORE (replace with DB in production) ───────────────────────
const projects = new Map();
const templates = [
  {
    id: 'tpl_hero',
    name: 'Hero Section Reveal',
    category: 'Landing Page',
    thumbnail: '🎯',
    description: 'Staggered entrance animation for hero text and CTA',
    duration: 2,
    fps: 60,
    canvas: { width: 800, height: 500 },
    layers: [
      { id: 'l1', name: 'Headline', type: 'text', color: '#6c63ff',
        props: { x: 60, y: 80, text: 'Move Fast', fontSize: 48, fontWeight: 800, color: '#e8e8f0' },
        keyframes: { opacity: [{t:0,v:0},{t:0.4,v:1}], y: [{t:0,v:110},{t:0.5,v:80}] }
      },
      { id: 'l2', name: 'Subheadline', type: 'text', color: '#4ade80',
        props: { x: 60, y: 148, text: 'Design animations with ease', fontSize: 18, fontWeight: 400, color: '#8888a8' },
        keyframes: { opacity: [{t:0.2,v:0},{t:0.6,v:1}], y: [{t:0.2,v:168},{t:0.7,v:148}] }
      },
      { id: 'l3', name: 'CTA Button', type: 'button', color: '#fb923c',
        props: { x: 60, y: 210, w: 160, h: 48, bg: '#6c63ff', text: 'Get Started', radius: 8 },
        keyframes: { opacity: [{t:0.5,v:0},{t:0.9,v:1}], scale: [{t:0.5,v:0.8},{t:1,v:1}] }
      },
    ]
  },
  {
    id: 'tpl_card',
    name: 'Card Stack Entry',
    category: 'UI Component',
    thumbnail: '🃏',
    description: 'Cards sliding in with staggered delay',
    duration: 1.5,
    fps: 60,
    canvas: { width: 800, height: 500 },
    layers: [
      { id: 'c1', name: 'Card 1', type: 'card', color: '#22d3ee',
        props: { x: 60, y: 80, w: 200, h: 140, bg: '#1c1c3a', radius: 12 },
        keyframes: { opacity: [{t:0,v:0},{t:0.4,v:1}], y: [{t:0,v:130},{t:0.5,v:80}] }
      },
      { id: 'c2', name: 'Card 2', type: 'card', color: '#f472b6',
        props: { x: 280, y: 80, w: 200, h: 140, bg: '#1c1c3a', radius: 12 },
        keyframes: { opacity: [{t:0.2,v:0},{t:0.6,v:1}], y: [{t:0.2,v:130},{t:0.7,v:80}] }
      },
      { id: 'c3', name: 'Card 3', type: 'card', color: '#facc15',
        props: { x: 500, y: 80, w: 200, h: 140, bg: '#1c1c3a', radius: 12 },
        keyframes: { opacity: [{t:0.4,v:0},{t:0.8,v:1}], y: [{t:0.4,v:130},{t:0.9,v:80}] }
      },
    ]
  },
  {
    id: 'tpl_loading',
    name: 'Loading Animation',
    category: 'UI Component',
    thumbnail: '⏳',
    description: 'Pulsing loader with spinning circle',
    duration: 2,
    fps: 60,
    canvas: { width: 800, height: 500 },
    layers: [
      { id: 'ld1', name: 'Spinner Ring', type: 'circle', color: '#6c63ff',
        props: { x: 360, y: 200, w: 80, h: 80, bg: 'transparent', borderColor: '#6c63ff' },
        keyframes: { rotation: [{t:0,v:0},{t:2,v:720}], opacity: [{t:0,v:0},{t:0.3,v:1}] }
      },
      { id: 'ld2', name: 'Center Dot', type: 'circle', color: '#4ade80',
        props: { x: 390, y: 230, w: 20, h: 20, bg: '#6c63ff' },
        keyframes: { scale: [{t:0,v:0.5},{t:0.5,v:1.2},{t:1,v:0.8},{t:1.5,v:1.2},{t:2,v:1}] }
      }
    ]
  }
];

// ─── PROJECT ROUTES ─────────────────────────────────────────────────────────

// GET all projects
app.get('/api/projects', (req, res) => {
  const list = Array.from(projects.values()).map(p => ({
    id: p.id, name: p.name, updatedAt: p.updatedAt,
    thumbnail: p.thumbnail, layerCount: (p.layers||[]).length, duration: p.duration
  }));
  res.json({ success: true, projects: list });
});

// GET single project
app.get('/api/projects/:id', (req, res) => {
  const project = projects.get(req.params.id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found' });
  res.json({ success: true, project });
});

// POST create project
app.post('/api/projects', (req, res) => {
  const id = 'proj_' + Date.now();
  const project = {
    id,
    name: req.body.name || 'Untitled Project',
    layers: req.body.layers || [],
    duration: req.body.duration || 5,
    fps: req.body.fps || 60,
    canvas: req.body.canvas || { width: 800, height: 500 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    thumbnail: req.body.thumbnail || null,
  };
  projects.set(id, project);
  res.status(201).json({ success: true, project });
});

// PUT update project
app.put('/api/projects/:id', (req, res) => {
  const project = projects.get(req.params.id);
  if (!project) return res.status(404).json({ success: false, error: 'Project not found' });
  const updated = { ...project, ...req.body, id: project.id, updatedAt: new Date().toISOString() };
  projects.set(req.params.id, updated);
  res.json({ success: true, project: updated });
});

// DELETE project
app.delete('/api/projects/:id', (req, res) => {
  if (!projects.has(req.params.id)) return res.status(404).json({ success: false, error: 'Not found' });
  projects.delete(req.params.id);
  res.json({ success: true });
});

// ─── TEMPLATE ROUTES ────────────────────────────────────────────────────────
app.get('/api/templates', (req, res) => {
  const { category } = req.query;
  const list = category ? templates.filter(t => t.category === category) : templates;
  res.json({ success: true, templates: list });
});

app.get('/api/templates/:id', (req, res) => {
  const tpl = templates.find(t => t.id === req.params.id);
  if (!tpl) return res.status(404).json({ success: false, error: 'Template not found' });
  res.json({ success: true, template: tpl });
});

// Apply template (creates new project from template)
app.post('/api/templates/:id/apply', (req, res) => {
  const tpl = templates.find(t => t.id === req.params.id);
  if (!tpl) return res.status(404).json({ success: false, error: 'Template not found' });
  const id = 'proj_' + Date.now();
  const project = {
    id, name: req.body.name || tpl.name,
    layers: JSON.parse(JSON.stringify(tpl.layers)),
    duration: tpl.duration, fps: tpl.fps, canvas: tpl.canvas,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  projects.set(id, project);
  res.status(201).json({ success: true, project });
});

// ─── EXPORT ROUTES ───────────────────────────────────────────────────────────
app.post('/api/export/css', (req, res) => {
  const { layers, duration, fps } = req.body;
  if (!layers) return res.status(400).json({ success: false, error: 'Missing layers' });

  let css = `/* MotionStudio — CSS Keyframes Export */\n/* Duration: ${duration}s | FPS: ${fps} */\n\n`;

  layers.forEach(layer => {
    Object.entries(layer.keyframes || {}).forEach(([prop, kfs]) => {
      const sorted = [...kfs].sort((a, b) => a.t - b.t);
      const animName = `${layer.id.replace(/[^a-zA-Z0-9]/g, '_')}_${prop}`;
      css += `@keyframes ${animName} {\n`;
      sorted.forEach(kf => {
        const pct = ((kf.t / duration) * 100).toFixed(1);
        let val = kf.v;
        if (prop === 'opacity') css += `  ${pct}% { opacity: ${val}; }\n`;
        else if (prop === 'x') css += `  ${pct}% { transform: translateX(${val}px); }\n`;
        else if (prop === 'y') css += `  ${pct}% { transform: translateY(${val}px); }\n`;
        else if (prop === 'scale') css += `  ${pct}% { transform: scale(${val}); }\n`;
        else if (prop === 'rotation') css += `  ${pct}% { transform: rotate(${val}deg); }\n`;
        else css += `  ${pct}% { ${prop}: ${val}; }\n`;
      });
      css += `}\n\n`;
      css += `.${layer.id}-${prop} {\n  animation: ${animName} ${duration}s ease forwards;\n}\n\n`;
    });
  });

  res.setHeader('Content-Type', 'text/css');
  res.setHeader('Content-Disposition', 'attachment; filename="motion-export.css"');
  res.send(css);
});

app.post('/api/export/framer', (req, res) => {
  const { layers, duration } = req.body;
  let code = `// MotionStudio — Framer Motion Export\nimport { motion } from 'framer-motion';\n\n`;

  layers.forEach(layer => {
    const initial = {}, animate = {}, transition = { duration };
    Object.entries(layer.keyframes || {}).forEach(([prop, kfs]) => {
      const sorted = [...kfs].sort((a, b) => a.t - b.t);
      if (sorted.length) initial[prop] = sorted[0].v;
      if (sorted.length > 1) animate[prop] = sorted[sorted.length - 1].v;
    });
    code += `// ${layer.name}\n`;
    code += `export const ${layer.id}Variants = {\n`;
    code += `  initial: ${JSON.stringify(initial)},\n`;
    code += `  animate: {\n    ...${JSON.stringify(animate)},\n    transition: ${JSON.stringify(transition)}\n  }\n`;
    code += `};\n\n`;
  });

  code += `// Usage:\n// <motion.div variants={layerVariants} initial="initial" animate="animate" />\n`;

  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Content-Disposition', 'attachment; filename="motion-framer.js"');
  res.send(code);
});

app.post('/api/export/lottie', (req, res) => {
  const { layers, duration, fps, canvas } = req.body;
  const lottie = {
    v: '5.7.4', fr: fps || 60, ip: 0, op: (duration || 5) * (fps || 60),
    w: canvas?.width || 800, h: canvas?.height || 500,
    nm: 'MotionStudio Export', ddd: 0, assets: [],
    layers: (layers || []).map((layer, i) => ({
      ddd: 0, ind: i + 1, ty: 4,
      nm: layer.name, sr: 1, ks: {
        o: { a: 0, k: 100 }, r: { a: 0, k: 0 },
        p: { a: 0, k: [layer.props?.x || 0, layer.props?.y || 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0, ip: 0, op: (duration || 5) * (fps || 60), st: 0, bm: 0
    }))
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="motion-export.json"');
  res.json(lottie);
});

app.post('/api/export/gsap', (req, res) => {
  const { layers, duration } = req.body;
  let code = `// MotionStudio — GSAP Timeline Export\nimport { gsap } from 'gsap';\n\nconst tl = gsap.timeline();\n\n`;

  layers.forEach(layer => {
    Object.entries(layer.keyframes || {}).forEach(([prop, kfs]) => {
      const sorted = [...kfs].sort((a, b) => a.t - b.t);
      sorted.forEach((kf, i) => {
        if (i === 0) return;
        const from = sorted[i - 1];
        const dur = (kf.t - from.t).toFixed(2);
        code += `tl.to('.${layer.id}', { ${prop}: ${kf.v}, duration: ${dur} }, ${from.t});\n`;
      });
    });
  });

  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Content-Disposition', 'attachment; filename="motion-gsap.js"');
  res.send(code);
});

// ─── ASSET ROUTES ────────────────────────────────────────────────────────────
app.post('/api/assets/thumbnail', (req, res) => {
  // In production: generate real thumbnail from canvas snapshot
  const { projectId, dataUrl } = req.body;
  if (projectId && projects.has(projectId)) {
    const project = projects.get(projectId);
    project.thumbnail = dataUrl;
    project.updatedAt = new Date().toISOString();
    projects.set(projectId, project);
  }
  res.json({ success: true });
});

// ─── HEALTH / INFO ───────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok', service: 'MotionStudio API',
    version: '1.0.0', timestamp: new Date().toISOString(),
    projects: projects.size, templates: templates.length,
  });
});

app.get('/api/info', (req, res) => {
  res.json({
    name: 'MotionStudio', version: '1.0.0',
    canvas: { defaultWidth: 800, defaultHeight: 500 },
    supportedExports: ['css', 'framer', 'lottie', 'gsap'],
    maxDuration: 30, maxLayers: 50, fps: [24, 30, 60],
  });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🎬 MotionStudio API running on http://localhost:${PORT}`);
  console.log(`   GET  /api/projects       - List projects`);
  console.log(`   POST /api/projects       - Create project`);
  console.log(`   GET  /api/templates      - List templates`);
  console.log(`   POST /api/export/css     - Export as CSS`);
  console.log(`   POST /api/export/framer  - Export as Framer Motion`);
  console.log(`   POST /api/export/lottie  - Export as Lottie JSON`);
  console.log(`   POST /api/export/gsap    - Export as GSAP\n`);
});

module.exports = app;
