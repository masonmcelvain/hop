import { test, expect } from "@fixtures/extension";
import type { Page } from "@playwright/test";

declare const chrome: {
   storage: {
      local: {
         clear(): Promise<void>;
         get(keys: string | string[] | null): Promise<Record<string, unknown>>;
         set(items: Record<string, unknown>): Promise<void>;
      };
   };
};

function getStorage(page: Page) {
   return page.evaluate(() => chrome.storage.local.get(null));
}

/** Waits until the popup has loaded, and so saved, its initial state. */
async function waitForInitialSave(page: Page) {
   await expect
      .poll(async () => (await getStorage(page)).HOP_STATE)
      .toBeDefined();
}

test("migrates links stored by version 1", async ({ page }) => {
   const legacy = {
      COLOR_MODE: "light",
      NEXT_LINK_ID: 3,
      LINK_STORAGE_KEYS: ["LINK_ID_2", "LINK_ID_0"],
      LINK_ID_0: { id: 0, name: "First", url: "https://a.test/", imageUrl: "" },
      LINK_ID_1: {
         id: 1,
         name: "Deleted",
         url: "https://b.test/",
         imageUrl: "",
      },
      LINK_ID_2: {
         id: 2,
         name: "Second",
         url: "https://c.test/",
         imageUrl: "",
      },
   };
   await waitForInitialSave(page);
   await page.evaluate(async (legacy) => {
      await chrome.storage.local.clear();
      await chrome.storage.local.set(legacy);
      localStorage.clear();
   }, legacy);
   await page.reload();

   await expect(page.getByRole("link")).toHaveText(["Second", "First"]);
   await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
   const stored = await getStorage(page);
   expect(stored.HOP_STATE).toEqual({
      version: 2,
      theme: "light",
      links: [legacy.LINK_ID_2, legacy.LINK_ID_0],
   });
   // Version 1 data is kept for now, in case the migration needs fixing.
   expect(stored).toMatchObject(legacy);
});

test("starts empty without stored links", async ({ page }) => {
   await waitForInitialSave(page);
   await page.evaluate(async () => {
      await chrome.storage.local.clear();
      localStorage.clear();
   });
   await page.reload();
   await expect(page.getByRole("link")).toHaveCount(0);
   const stored = await getStorage(page);
   expect(stored.HOP_STATE).toEqual({ version: 2, theme: "dark", links: [] });
});

test("reordered links are saved", async ({ links, pageWithLinks: page }) => {
   const [name1, name2, name3, ...rest] = links.map(({ name }) => name);
   await page
      .getByRole("link", { name: name1 })
      .dragTo(page.getByRole("link", { name: name3 }));
   await page.reload();
   await expect(page.getByRole("link")).toHaveText([
      name2,
      name3,
      name1,
      ...rest,
   ]);
});

test("deleted links are removed from storage", async ({
   links,
   pageWithLinks: page,
}) => {
   await page.getByRole("button", { name: "Edit links" }).click();
   await page.getByRole("button", { name: "Delete this link" }).first().click();
   await expect(page.getByRole("link")).toHaveCount(links.length - 1);
   const stored = await getStorage(page);
   const { links: storedLinks } = stored.HOP_STATE as { links: unknown[] };
   expect(storedLinks).toHaveLength(links.length - 1);
   expect(JSON.stringify(stored)).not.toContain(links[0].url);
});

test("edits the right link after reordering", async ({
   links,
   pageWithLinks: page,
}) => {
   const [name1, name2] = links.map(({ name }) => name);
   await page
      .getByRole("link", { name: name2 })
      .dragTo(page.getByRole("link", { name: name1 }));
   await page.getByRole("button", { name: "Edit links" }).click();
   await page.getByRole("button", { name: "Edit this link" }).first().click();
   await expect(page.getByPlaceholder("Name")).toHaveValue(name2);
});
