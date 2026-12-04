// The functions layout-check.js and page-check.js attach to the page's window, which check.mjs calls.
interface Window {
  layoutCheck: () => string[];
  pageCheck: () => Promise<string[]>;
}
