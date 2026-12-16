# Shared Components

The app uses page-local React components in `src/App.jsx` rather than a shared component library.

## Button
- Source: `src/App.jsx`
- Brief: Shared button/link primitive.
- Key props: `children`, `onClick`, `href`, `variant`, `className`
- Variants: `primary`, `secondary`, `outline-light`, `outline-dark`

## SectionHeading
- Source: `src/App.jsx`
- Brief: Reusable centered or left-aligned section heading.
- Key props: `tag`, `title`, `copy`, `align`

## Photo
- Source: `src/App.jsx`
- Brief: Image wrapper with fallback background handling.
- Key props: `file`, `alt`, `className`, `eager`

## BrowserFrame
- Source: `src/App.jsx`
- Brief: Styled product screenshot frame with address bar and zoom control.
- Key props: `view`, `onZoom`

