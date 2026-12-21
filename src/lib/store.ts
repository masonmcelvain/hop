import { useLayoutEffect, useReducer, useRef } from "preact/hooks";
import { DEFAULT_STATE, HopState } from "./links";
import { loadState, readCachedState, saveState } from "./storage";

type Update = (state: HopState) => HopState;

let state: HopState = readCachedState() ?? DEFAULT_STATE;
let saveError: string | null = null;
let loaded = false;
/** Changes made before `storage.local` was read, applied once it is. */
let pending: Update[] = [];
const listeners = new Set<() => void>();
/** Counts changes, so a component can tell it missed one. */
let version = 0;

function emit() {
   version++;
   listeners.forEach((listener) => listener());
}

function persist(next: HopState) {
   saveState(next).then(
      () => {
         if (saveError) {
            saveError = null;
            emit();
         }
      },
      (error: unknown) => {
         saveError = `Couldn't save your changes: ${
            error instanceof Error ? error.message : String(error)
         }`;
         emit();
      },
   );
}

export function commit(update: Update): void {
   if (!loaded) {
      pending.push(update);
      state = update(state);
      emit();
      return;
   }
   const next = update(state);
   if (next === state) return;
   state = next;
   emit();
   persist(next);
}

export function getState(): HopState {
   return state;
}

export function getSaveError(): string | null {
   return saveError;
}

export function initStore(): Promise<void> {
   return loadState().then(
      (stored) => {
         loaded = true;
         state = pending.reduce((acc, update) => update(acc), stored);
         if (pending.length) persist(state);
         pending = [];
         emit();
      },
      (error: unknown) => {
         // Stay unloaded, so nothing overwrites links that couldn't be read.
         saveError = `Couldn't load your links: ${
            error instanceof Error ? error.message : String(error)
         }`;
         emit();
      },
   );
}

/** Re-renders the calling component whenever the store changes. */
export function useStore(): HopState {
   const [, rerender] = useReducer((n: number, _: void) => n + 1, 0);
   const renderedVersion = useRef(version);
   renderedVersion.current = version;
   useLayoutEffect(() => {
      const listener = () => rerender();
      listeners.add(listener);
      // The store may have changed between rendering and subscribing.
      if (version !== renderedVersion.current) listener();
      return () => {
         listeners.delete(listener);
      };
   }, []);
   return state;
}
