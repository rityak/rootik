import { createContext, type ReactNode, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRootikTheme } from "../theme/rootik-provider";

export interface PortalProps {
  readonly children: ReactNode;
  /** Explicit mount target; otherwise uses the enclosing dialog scope, provider, or `document.body`. */
  readonly container?: HTMLElement | null;
}

interface PortalScopeValue {
  readonly container: HTMLElement | null;
  readonly providerContainer: HTMLElement | null;
}

const PortalScopeContext = /*#__PURE__*/ createContext<PortalScopeValue | null>(null);

/** Keeps nested floating overlays inside the native dialog's active top-layer subtree. */
export function PortalScope({ children }: { readonly children: ReactNode }) {
  const { portalContainer } = useRootikTheme();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const value = useMemo(
    () => ({ container, providerContainer: portalContainer }),
    [container, portalContainer],
  );

  return (
    <PortalScopeContext value={value}>
      {children}
      <div ref={setContainer} className="rk-portal-root" />
    </PortalScopeContext>
  );
}

const subscribeNoop = () => () => undefined;
const getClientMounted = () => true;
const getServerMounted = () => false;

/** Resolve the local target without requiring it to exist during SSR or the first client commit. */
export function usePortalTarget(): HTMLElement | null {
  const { portalContainer, hasProvider } = useRootikTheme();
  const scope = useContext(PortalScopeContext);
  if (scope && scope.providerContainer === portalContainer) {
    return scope.container;
  }
  return hasProvider ? portalContainer : typeof document !== "undefined" ? document.body : null;
}

/**
 * Hydration-safe portal targeting the nearest `RootikProvider`'s `.rk-portal-root` so overlays
 * inherit local `--rk-*` tokens and `clarity="minimal"` without bouncing through `document.body`.
 */
export function Portal({ children, container }: PortalProps) {
  const isClient = useSyncExternalStore(subscribeNoop, getClientMounted, getServerMounted);
  const target = usePortalTarget();

  if (!isClient) {
    return null;
  }

  if (container !== undefined) {
    return container ? createPortal(children, container) : null;
  }

  return target ? createPortal(children, target) : null;
}
