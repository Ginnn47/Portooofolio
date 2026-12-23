import type { ReactNode } from "react";

export default function Folder(props: {
  children: ReactNode;
  label: string;
  className?: string;
  color?: string;
  paperColor?: string;
  tabPosition?: "left" | "center" | "right";
  size?: number;
  variant?: "solid" | "matte";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  embeddedItems?: boolean;
  focusedItem?: number;
  draggable?: boolean;
  zoomOnClick?: boolean;
  closeOnOutsideClick?: boolean;
  intro?: boolean;
  tilt?: number;
  bounce?: number;
}): ReactNode;
