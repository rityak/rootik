import { type ReactNode, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRootikTheme } from "../theme/rootik-provider";

export interface PortalProps {
  readonly children: ReactNode;
  /** Optional explicit mount target; defaults to `RootikProvider`'s `.rk-portal-root` or `document.body` */
  readonly container?: HTMLElement | null;
}

const subscribeNoop = () => () => undefined;
const getClientMounted = () => true;
const getServerMounted = () => false;

/**
 * Hydration-safe portal targeting the nearest `RootikProvider`'s `.rk-portal-root` so overlays
 * inherit local `--rk-*` tokens and `clarity="minimal"` without bouncing through `document.body`.
 */
export function Portal({ children, container }: PortalProps) {
  const isClient = useSyncExternalStore(subscribeNoop, getClientMounted, getServerMounted);
  const { portalContainer, hasProvider } = useRootikTheme();

  if (!isClient) {
    return null;
  }

  if (container !== undefined) {
    return container ? createPortal(children, container) : null;
  }

  if (hasProvider) {
    return portalContainer ? createPortal(children, portalContainer) : null;
  }

  return createPortal(children, document.body);
}
