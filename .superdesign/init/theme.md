# Theme

## Compact token summary
- Framework: React 19 + Vite
- Styling: Tailwind CSS v4 via `@tailwindcss/vite`
- Color scheme: light only
- Body background: `#f7f4ef`
- Text: `#272521`
- Muted text: `#534c43`
- Primary action: `#925326`
- Primary hover: `#79421f`
- Surface: `#ffffff`
- Soft warm surface: `#f7f4ef`
- Border: `#e4ddd4`
- Font: Inter, system UI, sans-serif
- Border radius: small `6px`, medium `12px`, large `16px`

## Raw index.css

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;650;700;750;800&display=swap');
@import 'tailwindcss';

@theme {
  --color-blue-50: #f9f1e6;
  --color-blue-100: #f0e0cc;
  --color-blue-200: #e2c6a4;
  --color-blue-600: #925326;
  --color-blue-700: #79421f;
  --color-blue-800: #633617;
  --color-slate-50: #f7f4ef;
  --color-slate-200: #e4ddd4;
  --color-slate-300: #c7bcb0;
  --color-slate-600: #534c43;
  --color-slate-700: #443e36;
  --color-slate-900: #272521;
}

@layer base {
  :root { color-scheme: light; --bs-border-color-translucent: rgba(0, 0, 0, .175); }
  html {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    scroll-behavior: smooth;
    scroll-padding-top: 90px;
  }
  body { font-family: Inter, system-ui, sans-serif; color: #272521; background: #f7f4ef; }
  button, summary { cursor: pointer; }
  :focus-visible { outline: 2px solid #995722; outline-offset: 4px; }
}
```

