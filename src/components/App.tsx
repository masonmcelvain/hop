import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { followLink } from "../lib/browser";
import {
   addLink,
   deleteLink,
   Link,
   LinkInput,
   setLinkOrder,
   toggleTheme,
   updateLink,
} from "../lib/links";
import { commit, getSaveError, useStore } from "../lib/store";
import { ActionBar } from "./ActionBar";
import { Grid } from "./Grid";
import { LinkDialog, newLinkDraft } from "./LinkDialog";

/** `null` while closed; `link` is `null` when creating a new link. */
type DialogState = { link: Link | null; initial: LinkInput } | null;

const EMPTY_INPUT: LinkInput = { name: "", url: "", imageUrl: "" };

function editLink(link: Link): DialogState {
   const { name, url, imageUrl } = link;
   return { link, initial: { name, url, imageUrl } };
}

export function App() {
   const { theme, links } = useStore();
   const saveError = getSaveError();
   const [isEditMode, setIsEditMode] = useState(false);
   const [dialog, setDialog] = useState<DialogState>(null);

   const createLink = () =>
      newLinkDraft().then((initial) => setDialog({ link: null, initial }));

   // Read the current tab now, so the new link form opens already filled in.
   useLayoutEffect(() => {
      void newLinkDraft();
   }, []);

   useLayoutEffect(() => {
      document.documentElement.dataset.theme = theme;
   }, [theme]);

   // Effects run after paint, so a listener that captured state could miss
   // the change made by a key pressed just before. Read it from a ref instead.
   const latest = useRef({ dialog, isEditMode, links });
   latest.current = { dialog, isEditMode, links };

   // A layout effect, so shortcuts work as soon as the popup has rendered.
   useLayoutEffect(() => {
      const onKeyDown = (event: KeyboardEvent) => {
         const { dialog, isEditMode, links } = latest.current;
         if (dialog || event.defaultPrevented || event.altKey) return;
         if ((event.target as Element | null)?.closest?.("dialog")) return;
         const withModifier = event.ctrlKey || event.metaKey;
         // preventDefault stops a shortcut key from also being typed into the
         // form it opens.
         if (event.key === "e" && !withModifier) {
            event.preventDefault();
            setIsEditMode((editMode) => !editMode);
         } else if (event.key === "n" && !withModifier) {
            event.preventDefault();
            void createLink();
         } else if (/^[1-9]$/.test(event.key)) {
            const link = links[Number(event.key) - 1];
            if (!link) return;
            event.preventDefault();
            if (isEditMode) {
               setDialog(editLink(link));
            } else {
               followLink(link.url, withModifier);
            }
         }
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
   }, []);

   const onDialogSubmit = (input: LinkInput) => {
      const link = dialog?.link;
      commit((state) =>
         link
            ? updateLink(state, { ...input, id: link.id })
            : addLink(state, input),
      );
   };

   return (
      <>
         {saveError && (
            <p class="error" role="alert">
               {saveError}
            </p>
         )}
         <main class="page">
            <Grid
               links={links}
               isEditMode={isEditMode}
               onEdit={(link) => setDialog(editLink(link))}
               onDelete={(link) =>
                  commit((state) => deleteLink(state, link.id))
               }
               onReorder={(order) =>
                  commit((state) => setLinkOrder(state, order))
               }
            />
            <ActionBar
               theme={theme}
               isEditMode={isEditMode}
               onToggleEditMode={() => setIsEditMode((editMode) => !editMode)}
               onCreate={createLink}
               onToggleTheme={() => commit(toggleTheme)}
            />
         </main>
         <LinkDialog
            isOpen={dialog !== null}
            link={dialog?.link ?? null}
            initial={dialog?.initial ?? EMPTY_INPUT}
            onSubmit={onDialogSubmit}
            onClose={() => {
               setDialog(null);
               setIsEditMode(false);
            }}
         />
      </>
   );
}
