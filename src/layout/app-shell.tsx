import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type AppShellChrome = "unified" | "framed" | "flush";

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /**
   * "unified": single seamless canvas where TopBar, HeroBand, workspace, and BottomBar share one
   *            cohesive surface with optional ambient top glow (recommended for calm desktop apps & web panels).
   * "framed": translucent Arc-style outer shell with an inset rounded monolith workspace.
   * "flush": edge-to-edge hairline-sliced layout for multi-pane ops consoles.
   */
  readonly chrome?: AppShellChrome;
  /** Draws an outer 1px window frame & radius (useful for custom Tauri/Electron WebView windows) */
  readonly windowFrame?: boolean;
  /** Atmospheric backdrop slot (typically <Backdrop />) rendered behind the shell */
  readonly backdrop?: ReactNode;
  /** Top window/header bar slot (<TopBar />) */
  readonly topBar?: ReactNode;
  /** Left collapsible navigation slot (<NavRail />) */
  readonly navRail?: ReactNode;
  /** Bottom navigation slot (<BottomBar />) */
  readonly bottomBar?: ReactNode;
  /** Bottom grounded telemetry strip (<StatusBar />) */
  readonly statusBar?: ReactNode;
  /** Main workspace content */
  readonly children: ReactNode;
}

export function AppShell({
  ref,
  chrome = "unified",
  windowFrame = false,
  backdrop,
  topBar,
  navRail,
  bottomBar,
  statusBar,
  children,
  className,
  ...rest
}: AppShellProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-app-shell", className)}
      data-rk-chrome={chrome}
      data-rk-window-frame={windowFrame ? "true" : undefined}
      {...rest}
    >
      {backdrop}
      <div className="rk-shell-chrome" data-rk-surface={chrome === "unified" ? undefined : "shell"}>
        {topBar}
        <div className="rk-shell-body">
          {navRail}
          <main
            className="rk-shell-workspace"
            data-rk-surface={chrome === "unified" ? undefined : "workspace"}
          >
            {children}
          </main>
        </div>
        {bottomBar}
        {statusBar}
      </div>
    </div>
  );
}
