// Runs in <head>, before the first paint, so the popup never flashes the
// wrong theme. Kept free of imports so the bundle stays a few bytes.
try {
   const theme = localStorage.getItem("hop:theme");
   if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
   }
} catch {
   // Fall back to the default theme in popup.css.
}
