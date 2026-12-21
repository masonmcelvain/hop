import type { Theme } from "../lib/links";
import { EditIcon, MoonIcon, PlusIcon, SunIcon } from "./icons";

type ActionBarProps = {
   theme: Theme;
   isEditMode: boolean;
   onToggleEditMode: () => void;
   onCreate: () => void;
   onToggleTheme: () => void;
};

export function ActionBar({
   theme,
   isEditMode,
   onToggleEditMode,
   onCreate,
   onToggleTheme,
}: ActionBarProps) {
   return (
      <>
         <hr class="divider" />
         <div class="action-bar">
            <button
               type="button"
               class="icon-button"
               aria-label="Edit links"
               aria-pressed={isEditMode}
               title="Edit links (e)"
               onClick={onToggleEditMode}
            >
               <EditIcon />
            </button>
            <button
               type="button"
               class="icon-button"
               aria-label="Create new link"
               title="Create new link (n)"
               onClick={onCreate}
            >
               <PlusIcon size={32} />
            </button>
            <button
               type="button"
               class="icon-button"
               aria-label="Toggle color mode"
               title="Toggle color mode"
               onClick={onToggleTheme}
            >
               {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
         </div>
      </>
   );
}
