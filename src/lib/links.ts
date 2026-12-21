export type Link = {
   id: number;
   name: string;
   url: string;
   imageUrl: string;
};

export type LinkInput = Omit<Link, "id">;

export type Theme = "light" | "dark";

/** Everything Hop persists. The order of `links` is the display order. */
export type HopState = {
   theme: Theme;
   links: Link[];
};

export const DEFAULT_STATE: HopState = { theme: "dark", links: [] };

export function addLink(state: HopState, input: LinkInput): HopState {
   const id = state.links.reduce((max, link) => Math.max(max, link.id), -1) + 1;
   return { ...state, links: [...state.links, { ...input, id }] };
}

export function updateLink(state: HopState, updated: Link): HopState {
   return {
      ...state,
      links: state.links.map((link) =>
         link.id === updated.id ? updated : link,
      ),
   };
}

export function deleteLink(state: HopState, id: number): HopState {
   return { ...state, links: state.links.filter((link) => link.id !== id) };
}

export function setLinkOrder(state: HopState, links: Link[]): HopState {
   return { ...state, links };
}

export function toggleTheme(state: HopState): HopState {
   return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
}

/**
 * Returns `links` with the link `id` moved to `index`. An index past the end
 * moves the link to the end. Returns the same array if nothing moves.
 */
export function moveLink(links: Link[], id: number, index: number): Link[] {
   const from = links.findIndex((link) => link.id === id);
   const to = Math.min(index, links.length - 1);
   if (from === -1 || from === to) return links;
   const next = [...links];
   const [moved] = next.splice(from, 1);
   next.splice(to, 0, moved);
   return next;
}
