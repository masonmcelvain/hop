import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { LINK_NAME_MAX_LENGTH } from "../config/constants";
import { getCurrentTab } from "../lib/browser";
import type { Link, LinkInput } from "../lib/links";
import { CloseIcon } from "./icons";

const URL_MAX_LENGTH = 2048;

let currentTab: Promise<chrome.tabs.Tab | undefined> | undefined;

/**
 * The starting values for a new link, from the current tab. The tab is read
 * once, as it can't change while the popup is open; reading it before the
 * form opens means the form never changes under the user's typing.
 */
export function newLinkDraft(): Promise<LinkInput> {
   currentTab ??= getCurrentTab().catch(() => undefined);
   return currentTab.then((tab) => ({
      name: tab?.title?.slice(0, LINK_NAME_MAX_LENGTH) ?? "",
      url: tab?.url ?? "",
      imageUrl: tab?.favIconUrl ?? "",
   }));
}

type LinkDialogProps = {
   isOpen: boolean;
   /** The link to edit, or `null` to create a new link. */
   link: Link | null;
   /** The form's starting values. */
   initial: LinkInput;
   onSubmit: (input: LinkInput) => void;
   onClose: () => void;
};

/**
 * A native modal `<dialog>`, which provides the focus trap, Escape to close
 * and the backdrop.
 */
export function LinkDialog({
   isOpen,
   link,
   initial,
   onSubmit,
   onClose,
}: LinkDialogProps) {
   const ref = useRef<HTMLDialogElement>(null);
   const isOpenRef = useRef(isOpen);
   isOpenRef.current = isOpen;

   useLayoutEffect(() => {
      const dialog = ref.current;
      if (!dialog) return;
      if (isOpen && !dialog.open) dialog.showModal();
      if (!isOpen && dialog.open) dialog.close();
   }, [isOpen]);

   return (
      <dialog
         ref={ref}
         class="dialog"
         onClose={() => {
            // The close event is dispatched asynchronously, so it can arrive
            // after the dialog was closed by a prop change, or even opened
            // again. Only report a close the user made, such as with Escape.
            if (isOpenRef.current && !ref.current?.open) onClose();
         }}
      >
         {isOpen && (
            <LinkForm
               isNew={!link}
               initial={initial}
               onSubmit={(input) => {
                  onSubmit(input);
                  onClose();
               }}
               onCancel={onClose}
            />
         )}
      </dialog>
   );
}

type LinkFormProps = {
   isNew: boolean;
   initial: LinkInput;
   onSubmit: (input: LinkInput) => void;
   onCancel: () => void;
};

function LinkForm({ isNew, initial, onSubmit, onCancel }: LinkFormProps) {
   const [name, setName] = useState(initial.name);
   const [url, setUrl] = useState(initial.url);
   const [imageUrl, setImageUrl] = useState(initial.imageUrl);
   const [edited, setEdited] = useState({ name: false, url: false });

   const nameError =
      edited.name && !name ? "Please enter a name for the link" : "";
   const urlError = edited.url && !url ? "Please enter a URL for the link" : "";
   const imageUrlError =
      imageUrl && !isValidUrl(imageUrl) ? "Please enter a valid image URL" : "";
   const canSubmit = Boolean(name && url && !imageUrlError);

   const onInput =
      (field: "name" | "url" | "imageUrl", setValue: (value: string) => void) =>
      (event: Event) => {
         setValue((event.currentTarget as HTMLInputElement).value);
         if (field !== "imageUrl") {
            setEdited((current) => ({ ...current, [field]: true }));
         }
      };

   return (
      <form
         class="link-form"
         onSubmit={(event) => {
            event.preventDefault();
            if (canSubmit) onSubmit({ name, url, imageUrl });
         }}
      >
         <header class="dialog-header">
            <h1>{isNew ? "New link" : "Edit link"}</h1>
            <button
               type="button"
               class="icon-button small"
               aria-label="Close"
               title="Close (esc)"
               onClick={onCancel}
            >
               <CloseIcon size={16} />
            </button>
         </header>
         <label class="field">
            <span class="field-label">
               Name <span class="required">*</span>
            </span>
            <span class="input-with-counter">
               <input
                  autofocus
                  required
                  value={name}
                  onInput={onInput("name", setName)}
                  placeholder="Name"
                  maxLength={LINK_NAME_MAX_LENGTH}
                  aria-invalid={Boolean(nameError)}
               />
               <span class="counter">
                  {name.length}/{LINK_NAME_MAX_LENGTH}
               </span>
            </span>
            <span class="field-error">{nameError}</span>
         </label>
         <label class="field">
            <span class="field-label">
               Link URL <span class="required">*</span>
            </span>
            <input
               required
               value={url}
               onInput={onInput("url", setUrl)}
               placeholder="Link URL"
               maxLength={URL_MAX_LENGTH}
               aria-invalid={Boolean(urlError)}
            />
            <span class="field-error">{urlError}</span>
         </label>
         <label class="field">
            <span class="field-label">Image URL</span>
            <input
               value={imageUrl}
               onInput={onInput("imageUrl", setImageUrl)}
               placeholder="Image URL"
               maxLength={URL_MAX_LENGTH}
               aria-invalid={Boolean(imageUrlError)}
            />
            <span class="field-error">{imageUrlError}</span>
         </label>
         <button type="submit" class="submit-button" disabled={!canSubmit}>
            {isNew ? "Create" : "Update"}
         </button>
      </form>
   );
}

function isValidUrl(value: string): boolean {
   try {
      new URL(value);
      return true;
   } catch {
      return false;
   }
}
