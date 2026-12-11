# Stage 17 — Media, Profiles & Code Entry

**Status:** Done

**Phase:** Stage Checkup complete

**Authorized:** complete iterative roadmap; continuation 2026-12-10.

## Goal

Close Avatar, AvatarGroup, Thumbnail, ImageGrid, Lightbox, PinInput and QrCode using existing native controls, tokens and Modal lifecycle. Baseline: 152 core, 319 browser, 46 compiled TSX.

## Design / Technical Approach

- Avatar: named image/initials fallback, deterministic Unicode initials, native div attributes/ref, image failure keyed to source; group receives keyed people, bounded visible count and truthful overflow label.
- Thumbnail: native figure/img/caption, explicit alt, loading/error fallback that cannot carry over to another source. ImageGrid receives immutable unique keyed items; optional selection uses native buttons, accepted IDs and disabled semantics. Media data/loading ownership stays with the application.
- Lightbox: existing Modal handles top-layer/portals/focus/Escape. Controlled open and keyed active image independent of order; buttons and arrows navigate available images, dynamic removal chooses an existing view without inventing an accepted ID. No custom focus trap or global keys. No zoom/gesture engine.
- PinInput: one native text input with OTP autocomplete, inputMode/pattern/length; visual spacing does not split autofill/paste/IME into multiple hidden controls. Digits or alphanumeric ASCII canonical input; controlled/default accepted value, native required/custom length validity, native form/reset/fieldset/external form ownership. Completion callback only on a user transition to a complete accepted candidate.
- QrCode: deterministic local UTF-8 byte encoding with ECI 26, QR versions 1–10, ECC L, Reed–Solomon blocks/interleaving, function/version/format bits and eight-mask penalty selection. Bound nonempty valid payload to 270 UTF-8 bytes, explicit error beyond limit, never truncate. Static SVG with four-module quiet zone and light opaque scan surface independent of dark theme. Default black/white is a machine-readable format requirement; title/description and original text alternative available. No network or new runtime dependency.

## Non-Goals

Uploads/cropping/CDN, image editing, virtualization, modal gesture/zoom, authentication/OTP transport, QR scanning, configurable QR design/logos or legacy props. The remaining editors/desktop/decor stages remain required.

## File Structure

`src/media/` components/private QR model/CSS, `src/controls/pin-input.tsx`; Media Lab, source browser fixture, installed consumer and `docs/guides/media-and-code-entry.md`.

## Verification Criteria

- SSR/hydration/native refs and attributes; source replacement/error races, empty/duplicate IDs, group overflow, truthful alt text and narrow/large type/light/minimal/reduced modes.
- Lightbox stable identity, controlled rejection, dynamic removal, Modal focus restoration/local Provider; grid defaults never submit native forms.
- Pin paste/autofill/IME, canonical value, min/max/full length, canceled/native reset, controlled rejection, disabled fieldset/first legend and external form ownership.
- QR independently decode ASCII, Cyrillic/emoji, version boundaries/multiple RS blocks; oversized input explicit error, deterministic SSR, quiet zone/contrast and zero network requests.
- Preserve previous browser suite; check/stories/browser/consumer, compiled guide, live Ladle and API/CSS/docs review; update catalogue/ADR/roadmap/todo/memory and clean before stage 18.

## Technical references

QR block sizes and standard placement: [error correction table](https://www.thonky.com/qr-code-tutorial/error-correction-table), [format/version bits](https://www.thonky.com/qr-code-tutorial/format-version-information). These describe the format; implementation stays private and dependency-free.

## Acceptance — 2026-12-10

Check/stories pass, 336/336 source browser/format tests (15 media + 2 QR vector tests), installed types/SSR/hydration/native media/OTP flows and 49 compiled TSX. All 21 golden QR payloads independently decoded with ZXing-C++ 3.2.2, including every version/RS boundary and Unicode. Live Ladle desktop and 360px/20px dialog: no page/console errors or document overflow; four mode/clarity combinations also browser-tested. API/CSS/docs reviewed, DEC-026/catalogue (159 core) updated and clean completed. Continue stage 18; 14 behaviors remain.
