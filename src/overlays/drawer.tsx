import { cx } from "../lib/cx";
import { Modal, type ModalProps } from "./modal";

export type DrawerSide = "left" | "right" | "top" | "bottom";
export interface DrawerProps extends ModalProps {
  readonly side?: DrawerSide;
}
export function Drawer({ side = "right", className, ...rest }: DrawerProps) {
  return <Modal {...rest} className={cx("rk-drawer", className)} data-rk-side={side} />;
}
