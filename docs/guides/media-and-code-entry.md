# Media and code entry

Avatar/AvatarGroup, Thumbnail/ImageGrid/Lightbox, PinInput and QrCode are core exports. Import `rootik/styles.css` once and mount under RootikProvider. Image URLs and authentication/data exchange belong to the application.

## People and a keyed gallery

Avatar exposes its `name` as the accessible image label; absent/failed sources show Unicode initials. `initials` overrides the fallback text. AvatarGroup takes unique keyed `people`, limits visible avatars with `maxVisible` (0–100), and labels its truthful overflow count through `formatOverflow`. It is a native list; refs target its ul and Avatar refs target a div. Native attributes/className/style remain available.

```tsx
import { AvatarGroup, ImageGrid, Stack, type MediaItem } from "rootik";

const images: readonly MediaItem[] = [
  { id: "route", src: "/route.png", alt: "Route from North to East", caption: "Current connection" },
];
export function ConnectionMedia() {
  return <Stack gap={3}>
    <AvatarGroup label="Maintainers" maxVisible={2} people={[
      { id: "anna", name: "Анна Ёлкина" }, { id: "max", name: "Max River", src: "/max.png" },
      { id: "li", name: "李" },
    ]} />
    <ImageGrid label="Route diagrams" items={images} />
  </Stack>;
}
```

Thumbnail is a native figure/img/caption with required `alt`, cover/contain fit and optional `imageProps` for loading, srcSet, sizes and native image events. Failed images retain their accessible label. Image state is keyed by source/srcSet; replacing a failed source retries without inheriting the old failure. Empty alt makes the image decorative. Thumbnail refs target the figure.

ImageGrid is a native ul with bounded minimum tile width and local responsive columns. Unique `items[].id` defines identity. `interactive` adds ordinary native buttons, `value/defaultValue/onValueChange` owns the accepted selection, `onItemActivate` handles repeated activation independently of a selection change. Disabled items cannot activate. Duplicate IDs produce an explicit error. Grid controls default to `type=button`; transport and selected IDs are not implicitly serialized into a form.

## Modal image viewing

```tsx
import { useState } from "react";
import { ImageGrid, Lightbox, type MediaItem } from "rootik";

export function RouteGallery({ items }: { items: readonly MediaItem[] }) {
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  return <>
    <ImageGrid items={items} interactive value={image} onValueChange={setImage}
      onItemActivate={() => setOpen(true)} />
    <Lightbox items={items} open={open} onOpenChange={setOpen}
      value={image} onValueChange={setImage} title="Route diagrams" />
  </>;
}
```

Lightbox composes the existing Modal: native dialog top-layer, local Provider tokens, Escape/backdrop dismissal and focus restoration. Its ref and native props target the dialog. Buttons and Left/Right navigate enabled images in input order, respecting RTL. No global keyboard listener is installed; editable content retains its editing keys. IDs survive reorder; removing the accepted image shows the first available image without emitting a fabricated accepted change. Controlled rejection preserves the accepted view. Empty/duplicate data shows `emptyLabel`; names for navigation/close/empty states are configurable. SSR omits the portal as with Modal. Zoom/pan, media fetching and image editing are outside this contract.

## Native OTP and local QR

```tsx
import { useState } from "react";
import { Field, PinInput, QrCode, Stack } from "rootik";

export function PairingCode() {
  const [code, setCode] = useState("");
  return <Stack gap={3}>
    <Field label="Connection code" required>{(field) =>
      <PinInput {...field} name="code" length={6} value={code} onValueChange={setCode} />
    }</Field>
    <QrCode label="Connection address" value="rootik://pair/north" />
  </Stack>;
}
```

PinInput is one real text input: native paste, autofill/`one-time-code`, IME, FormData, focus, required and fieldset disabling remain native. Its ref targets that input. `length` is bounded to 1–32 (default 6). `alphabet="digits"` keeps ASCII digits; `alphanumeric` keeps ASCII letters/digits and uppercases letters. Values are canonicalized and limited to length; paste may contain separators. Incomplete nonempty codes are invalid even without required. Empty codes are valid unless required. `incompleteMessage` customizes validity text. Input `maxLength` is deliberately omitted so a formatted pasted code can be normalized before limiting it.

`value/defaultValue/onValueChange` controls the canonical value. `onComplete` runs only after a user change is accepted at full length, including completed paste/composition, and never for SSR/default/external initialization, reset or controlled rejection. Native reset restores uncontrolled defaults after the browser default action, preserves controlled values, respects preventDefault and follows the current external form owner. Hidden duplicate inputs and separate per-digit focus are not used. UI state does not authenticate or submit automatically.

QrCode encodes 1–270 valid UTF-8 bytes locally, including Cyrillic and emoji, with ECI 26 and ECC L in versions 1–10. Empty, oversized or ill-formed Unicode values produce the named invalid state; content is never truncated. Static SVG includes a four-module quiet zone and fixed black/white contrast for scanners independent of the UI theme. `size` bounds rendered size (64–2048), responsive max-width prevents page overflow. `label` names the image, its description contains the original value, and `invalidLabel` names failures. Its ref targets SVG. Do not remove the quiet zone or invert its colors; long payloads need enough physical module size to scan. No image, request or third-party runtime library is involved.

The private encoder is checked against independently decoded ZXing vectors across version/RS boundaries; [format/block reference](https://www.thonky.com/qr-code-tutorial/error-correction-table). New code does not carry the former release's props or a general QR design engine.
