# Layouts

## App Shell
- Entry: `src/main.jsx`
- `src/main.jsx` imports `src/index.css` and mounts `src/App.jsx` into `#root`.

## Fixed Header
- Source: `src/App.jsx`
- Renders a fixed, translucent white navigation bar, brand image, desktop nav, mobile menu, and product dropdown.

```jsx
<header className="header_sec">
  <div className="header-container">
    <nav aria-label="Main navigation" className="flex h-[42px] items-center justify-between gap-3">
      <a href="#top" className="inline-flex h-full shrink-0 items-center">
        <img src="/images/mettastay-logo.png" alt="Mettastay logo" className="h-auto w-[150px]" />
      </a>
    </nav>
  </div>
</header>
```

## Footer
- Source: `src/App.jsx`
- Renders the brand, product and solution links, contact details, and back-to-top link.

