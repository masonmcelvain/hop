import type { ComponentChildren } from "preact";

// Icons from Feather (https://feathericons.com), MIT licensed.

function Icon({
   size,
   children,
}: {
   size: number;
   children: ComponentChildren;
}) {
   return (
      <svg
         width={size}
         height={size}
         viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         stroke-width="2"
         stroke-linecap="round"
         stroke-linejoin="round"
         aria-hidden="true"
      >
         {children}
      </svg>
   );
}

type IconProps = { size?: number };

export const EditIcon = ({ size = 24 }: IconProps) => (
   <Icon size={size}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
   </Icon>
);

export const PencilIcon = ({ size = 24 }: IconProps) => (
   <Icon size={size}>
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
   </Icon>
);

export const PlusIcon = ({ size = 24 }: IconProps) => (
   <Icon size={size}>
      <path d="M12 5v14M5 12h14" />
   </Icon>
);

export const CloseIcon = ({ size = 24 }: IconProps) => (
   <Icon size={size}>
      <path d="M18 6 6 18M6 6l12 12" />
   </Icon>
);

export const MoonIcon = ({ size = 24 }: IconProps) => (
   <Icon size={size}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
   </Icon>
);

export const SunIcon = ({ size = 24 }: IconProps) => (
   <Icon size={size}>
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
   </Icon>
);

export const ImageIcon = ({ size = 24 }: IconProps) => (
   <Icon size={size}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
   </Icon>
);
