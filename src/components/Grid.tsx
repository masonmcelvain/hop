import { useEffect, useRef, useState } from "preact/hooks";
import { followLink } from "../lib/browser";
import { Link, moveLink } from "../lib/links";
import { CloseIcon, ImageIcon, PencilIcon } from "./icons";

const COLUMN_COUNT = 3;
/** How far the pointer moves before a press becomes a drag, in pixels. */
const DRAG_THRESHOLD = 4;

type GridProps = {
   links: Link[];
   isEditMode: boolean;
   onEdit: (link: Link) => void;
   onDelete: (link: Link) => void;
   onReorder: (links: Link[]) => void;
};

type Drag = {
   id: number;
   order: Link[];
   startX: number;
   startY: number;
   /** Where in the card the pointer grabbed it. */
   offsetX: number;
   offsetY: number;
   width: number;
   isDragging: boolean;
};

type Preview = {
   id: number;
   order: Link[];
   x: number;
   y: number;
   width: number;
};

/**
 * Links are reordered by dragging them with the pointer. While dragging, the
 * grid previews the new order, which is only saved on release.
 *
 * Pointer events are used rather than the HTML drag and drop API, which gives
 * control over how the drag looks and behaves the same in every browser.
 */
export function Grid({
   links,
   isEditMode,
   onEdit,
   onDelete,
   onReorder,
}: GridProps) {
   // Pointer events can arrive faster than renders, so the drag is tracked in
   // a ref; `preview` mirrors it for rendering.
   const drag = useRef<Drag | null>(null);
   const [preview, setPreview] = useState<Preview | null>(null);
   const isClickSuppressed = useRef(false);
   const latest = useRef({ links, onReorder });
   latest.current = { links, onReorder };

   const shown = preview?.order ?? links;
   const cellCount = Math.ceil(shown.length / COLUMN_COUNT) * COLUMN_COUNT;

   useEffect(() => {
      const end = (shouldSave: boolean) => {
         const current = drag.current;
         drag.current = null;
         if (!current?.isDragging) return;
         isClickSuppressed.current = true;
         setPreview(null);
         if (shouldSave && current.order !== latest.current.links) {
            latest.current.onReorder(current.order);
         }
      };
      const onPointerMove = (event: PointerEvent) => {
         const current = drag.current;
         if (!current) return;
         const distance = Math.hypot(
            event.clientX - current.startX,
            event.clientY - current.startY,
         );
         if (!current.isDragging && distance < DRAG_THRESHOLD) return;
         current.isDragging = true;
         const cell = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLElement>("[data-index]");
         if (cell) {
            current.order = moveLink(
               current.order,
               current.id,
               Number(cell.dataset.index),
            );
         }
         setPreview({
            id: current.id,
            order: current.order,
            x: event.clientX - current.offsetX,
            y: event.clientY - current.offsetY,
            width: current.width,
         });
      };
      const onPointerUp = () => end(true);
      const onCancel = () => end(false);
      const onKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape" && drag.current?.isDragging) {
            event.preventDefault();
            end(false);
         }
      };
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("blur", onCancel);
      window.addEventListener("keydown", onKeyDown, true);
      return () => {
         window.removeEventListener("pointermove", onPointerMove);
         window.removeEventListener("pointerup", onPointerUp);
         window.removeEventListener("pointercancel", onCancel);
         window.removeEventListener("blur", onCancel);
         window.removeEventListener("keydown", onKeyDown, true);
      };
   }, []);

   const startDrag = (link: Link) => (event: PointerEvent) => {
      isClickSuppressed.current = false;
      if (event.button !== 0) return;
      const card = (event.currentTarget as HTMLElement).getBoundingClientRect();
      drag.current = {
         id: link.id,
         order: links,
         startX: event.clientX,
         startY: event.clientY,
         offsetX: event.clientX - card.left,
         offsetY: event.clientY - card.top,
         width: card.width,
         isDragging: false,
      };
   };

   const dragged = preview && links.find((link) => link.id === preview.id);

   return (
      <>
         <div class={preview ? "grid is-dragging" : "grid"}>
            {Array.from({ length: cellCount }, (_, index) => {
               const link = shown[index];
               return (
                  <div
                     key={link ? link.id : `empty-${index}`}
                     class="cell"
                     data-index={index}
                     data-testid={link ? "non-empty-cell" : "empty-cell"}
                  >
                     {link && (
                        <>
                           {isEditMode && !preview && (
                              <div class="cell-actions">
                                 <button
                                    type="button"
                                    class="icon-button small"
                                    aria-label="Edit this link"
                                    title="Edit"
                                    onClick={() => onEdit(link)}
                                 >
                                    <PencilIcon size={16} />
                                 </button>
                                 <button
                                    type="button"
                                    class="icon-button small danger"
                                    aria-label="Delete this link"
                                    title="Delete"
                                    onClick={() => onDelete(link)}
                                 >
                                    <CloseIcon size={20} />
                                 </button>
                              </div>
                           )}
                           <a
                              class={
                                 link.id === preview?.id
                                    ? "card placeholder"
                                    : "card"
                              }
                              href={link.url}
                              draggable={false}
                              aria-disabled={isEditMode || undefined}
                              onPointerDown={startDrag(link)}
                              onClick={(event) => {
                                 event.preventDefault();
                                 if (isEditMode || isClickSuppressed.current)
                                    return;
                                 followLink(
                                    link.url,
                                    event.ctrlKey || event.metaKey,
                                 );
                              }}
                           >
                              <CardContent link={link} />
                           </a>
                        </>
                     )}
                  </div>
               );
            })}
         </div>
         {preview && dragged && (
            <div
               class="card drag-ghost"
               aria-hidden="true"
               style={{
                  left: `${preview.x}px`,
                  top: `${preview.y}px`,
                  width: `${preview.width}px`,
               }}
            >
               <CardContent link={dragged} />
            </div>
         )}
      </>
   );
}

function CardContent({ link }: { link: Link }) {
   return (
      <>
         {link.imageUrl ? (
            <img
               src={link.imageUrl}
               alt={link.name}
               width={32}
               height={32}
               draggable={false}
            />
         ) : (
            <span class="placeholder-image">
               <ImageIcon size={32} />
            </span>
         )}
         <span class="card-name">{link.name}</span>
      </>
   );
}
