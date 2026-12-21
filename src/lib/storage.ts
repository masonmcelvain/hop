import { ext } from "./browser";
import { DEFAULT_STATE, HopState, Link, Theme } from "./links";

/**
 * Hop's state lives under one key in `storage.local`:
 *
 *    HOP_STATE: { version: 2, theme, links: [...] }
 *
 * Version 1 stored each link under its own key (`LINK_ID_<n>`), plus
 * `LINK_STORAGE_KEYS` for their order, `NEXT_LINK_ID` and `COLOR_MODE`. That
 * split worked around the 8 KB per-item quota of `storage.sync` (#24, #25).
 * Hop moved to `storage.local` in #30, which has no per-item quota, only a
 * total (10 MB in Chrome).
 */
export const STORAGE_KEY = "HOP_STATE";
const STORAGE_VERSION = 2;

/**
 * Copies of the theme and state in `localStorage`, which can be read
 * synchronously. They let the popup paint its real content in the first
 * frame; `storage.local` stays the source of truth.
 */
export const THEME_CACHE_KEY = "hop:theme";
const STATE_CACHE_KEY = "hop:state";

const LegacyKey = {
   COLOR_MODE: "COLOR_MODE",
   LINK_STORAGE_KEYS: "LINK_STORAGE_KEYS",
} as const;

export async function loadState(): Promise<HopState> {
   const { [STORAGE_KEY]: stored } = await ext.storage.local.get(STORAGE_KEY);
   let state: HopState;
   if (stored === undefined) {
      state = await readLegacyState();
      await ext.storage.local.set({ [STORAGE_KEY]: toStored(state) });
   } else {
      state = parseState(stored) ?? DEFAULT_STATE;
   }
   writeCache(state);
   return state;
}

export async function saveState(state: HopState): Promise<void> {
   await ext.storage.local.set({ [STORAGE_KEY]: toStored(state) });
   writeCache(state);
}

export function readCachedState(): HopState | undefined {
   try {
      const cached = localStorage.getItem(STATE_CACHE_KEY);
      return cached ? parseState(JSON.parse(cached)) : undefined;
   } catch {
      return undefined;
   }
}

function writeCache(state: HopState): void {
   try {
      localStorage.setItem(THEME_CACHE_KEY, state.theme);
      localStorage.setItem(STATE_CACHE_KEY, JSON.stringify(state));
   } catch {
      // The cache is only an optimization.
   }
}

function toStored(state: HopState) {
   return { version: STORAGE_VERSION, ...state };
}

/**
 * Reads version 1 storage. The version 1 keys are left in place so that
 * nothing is lost if this migration has a bug.
 * TODO: remove them in a later release.
 */
async function readLegacyState(): Promise<HopState> {
   const legacy = await ext.storage.local.get([
      LegacyKey.COLOR_MODE,
      LegacyKey.LINK_STORAGE_KEYS,
   ]);
   const keys = legacy[LegacyKey.LINK_STORAGE_KEYS];
   const linkKeys = Array.isArray(keys)
      ? keys.filter((key): key is string => typeof key === "string")
      : [];
   const storedLinks = linkKeys.length
      ? await ext.storage.local.get(linkKeys)
      : {};
   return {
      theme: parseTheme(legacy[LegacyKey.COLOR_MODE]) ?? DEFAULT_STATE.theme,
      links: parseLinks(linkKeys.map((key) => storedLinks[key])),
   };
}

function parseState(input: unknown): HopState | undefined {
   if (!isRecord(input)) return undefined;
   return {
      theme: parseTheme(input.theme) ?? DEFAULT_STATE.theme,
      links: parseLinks(input.links),
   };
}

/** Keeps every valid link with a unique id, and drops the rest. */
function parseLinks(input: unknown): Link[] {
   if (!Array.isArray(input)) return [];
   const ids = new Set<number>();
   return input.filter((link): link is Link => {
      if (!isLink(link) || ids.has(link.id)) return false;
      ids.add(link.id);
      return true;
   });
}

function isLink(input: unknown): input is Link {
   return (
      isRecord(input) &&
      typeof input.id === "number" &&
      typeof input.name === "string" &&
      typeof input.url === "string" &&
      typeof input.imageUrl === "string"
   );
}

export function parseTheme(input: unknown): Theme | undefined {
   return input === "light" || input === "dark" ? input : undefined;
}

function isRecord(input: unknown): input is Record<string, unknown> {
   return typeof input === "object" && input !== null;
}
