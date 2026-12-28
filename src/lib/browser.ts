/**
 * The WebExtension API. Firefox exposes promise-based APIs on `browser`;
 * Chrome's Manifest V3 `chrome` APIs return promises too, so no polyfill is
 * needed for the calls Hop makes.
 */
export const ext: typeof chrome =
   (globalThis as { browser?: typeof chrome }).browser ?? chrome;

export async function getCurrentTab(): Promise<chrome.tabs.Tab | undefined> {
   const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
   return tab;
}

export async function navigateCurrentTab(url: string): Promise<void> {
   const tab = await getCurrentTab();
   if (tab?.url) {
      await ext.history.addUrl({ url: tab.url });
   }
   if (tab?.id === undefined) {
      await ext.tabs.update({ url });
   } else {
      await ext.tabs.update(tab.id, { url });
   }
   window.close();
}

export async function openInNewTab(url: string): Promise<void> {
   await ext.tabs.create({ url, active: false });
}

/** Opens `url` in the current tab, or in a background tab if `inNewTab`. */
export function followLink(url: string, inNewTab: boolean): void {
   if (inNewTab) {
      void openInNewTab(url);
   } else {
      void navigateCurrentTab(url);
   }
}
