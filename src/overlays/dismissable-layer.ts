import { type RefObject, useEffect, useRef } from "react";
import { isElementInert } from "../lib/inert";

interface LayerOptions {
  readonly element: HTMLElement | null;
  readonly anchorRef?: RefObject<HTMLElement | null>;
  readonly open?: boolean;
  readonly modal?: boolean;
  readonly onEscape?: () => void;
  readonly onPointerOutside?: (event: PointerEvent) => void;
  readonly containsPointer?: (event: PointerEvent) => boolean;
}

interface Layer {
  readonly element: HTMLElement;
  readonly anchorRef?: RefObject<HTMLElement | null>;
  readonly modal: boolean;
  readonly options: RefObject<LayerOptions>;
}

interface LayerStore {
  readonly layers: Layer[];
  readonly destroy: () => void;
}

const stores = new WeakMap<Document, LayerStore>();

function directlyContainsLayer(parent: Layer, child: Layer): boolean {
  return (
    parent !== child &&
    (parent.element.contains(child.element) ||
      (child.anchorRef?.current != null && parent.element.contains(child.anchorRef.current)))
  );
}

function containsLayer(parent: Layer, child: Layer, layers: readonly Layer[]): boolean {
  const visited = new Set<Layer>([parent]);
  const pending = [parent];
  while (pending.length > 0) {
    const current = pending.pop();
    if (!current) {
      break;
    }
    for (const layer of layers) {
      if (!visited.has(layer) && directlyContainsLayer(current, layer)) {
        if (layer === child) {
          return true;
        }
        visited.add(layer);
        pending.push(layer);
      }
    }
  }
  return false;
}

function topLayer(layers: readonly Layer[], allLayers: readonly Layer[] = layers): Layer | undefined {
  return layers.reduce<Layer | undefined>((top, layer) => {
    if (!top || containsLayer(top, layer, allLayers)) {
      return layer;
    }
    return containsLayer(layer, top, allLayers) ? top : layer;
  }, undefined);
}

function activeLayers(layers: readonly Layer[]): readonly Layer[] {
  const connected = layers.filter((layer) => layer.element.isConnected && !isElementInert(layer.element));
  const modal = topLayer(connected.filter((layer) => layer.modal));
  return modal
    ? connected.filter((layer) => layer === modal || modal.element.contains(layer.element))
    : connected;
}

function createStore(doc: Document): LayerStore {
  const layers: Layer[] = [];
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) {
      return;
    }
    const layer = topLayer(activeLayers(layers));
    const dismiss = layer?.options.current.onEscape;
    // Let native dialogs dispatch `cancel` when no floating child consumes Escape.
    if (dismiss) {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    }
  };
  const onPointerDown = (event: PointerEvent) => {
    const active = activeLayers(layers);
    const layer = topLayer(
      active.filter((entry) => entry.options.current.onPointerOutside != null),
      active,
    );
    if (!layer) {
      return;
    }
    const target = event.target as Node | null;
    const options = layer.options.current;
    const inside = options.containsPointer
      ? options.containsPointer(event)
      : target != null &&
        (layer.element.contains(target) ||
          Boolean(layer.anchorRef?.current?.contains(target)) ||
          active.some((child) => child.element.contains(target) && containsLayer(layer, child, active)));
    if (!inside) {
      options.onPointerOutside?.(event);
    }
  };
  doc.addEventListener("keydown", onKeyDown);
  doc.addEventListener("pointerdown", onPointerDown, true);
  return {
    layers,
    destroy: () => {
      doc.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("pointerdown", onPointerDown, true);
    },
  };
}

/** One dismissal per interaction, with nested layers taking precedence over their parents. */
export function useDismissableLayer(options: LayerOptions): void {
  const latest = useRef(options);
  latest.current = options;
  const { element, anchorRef, open = true, modal = false } = options;

  useEffect(() => {
    if (!open || !element) {
      return;
    }
    const doc = element.ownerDocument;
    const store = stores.get(doc) ?? createStore(doc);
    stores.set(doc, store);
    const layer: Layer = { element, anchorRef, modal, options: latest };
    store.layers.push(layer);
    return () => {
      const index = store.layers.indexOf(layer);
      if (index >= 0) {
        store.layers.splice(index, 1);
      }
      if (store.layers.length === 0) {
        store.destroy();
        stores.delete(doc);
      }
    };
  }, [element, anchorRef, open, modal]);
}
