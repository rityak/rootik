import { useState } from "react";
import {
  Avatar,
  AvatarGroup,
  Button,
  Field,
  Heading,
  ImageGrid,
  Input,
  Lightbox,
  type MediaItem,
  PinInput,
  QrCode,
  Stack,
  Thumbnail,
} from "../index";

const picture = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="${color}"/><path d="M0 140 70 40 130 100 180 30 240 110V160H0" fill="white" fill-opacity=".35"/></svg>`)}`;
export const mediaItems: readonly MediaItem[] = Object.freeze([
  Object.freeze({ id: "north", src: picture("slateblue"), alt: "North mountains", caption: "North route" }),
  Object.freeze({ id: "south", src: picture("teal"), alt: "South mountains", caption: "South route" }),
  Object.freeze({ id: "disabled", src: picture("gray"), alt: "Unavailable image", disabled: true }),
  Object.freeze({ id: "east", src: picture("sienna"), alt: "East mountains", caption: "East route" }),
]);
export function MediaDemo() {
  const [selected, setSelected] = useState<string | null>("north"),
    [open, setOpen] = useState(false),
    [removed, setRemoved] = useState(false),
    [reject, setReject] = useState(false),
    [disabled, setDisabled] = useState(false),
    [cancelReset, setCancelReset] = useState(false),
    [code, setCode] = useState("12"),
    [complete, setComplete] = useState(0),
    [payload, setPayload] = useState(""),
    [qr, setQr] = useState("rootik://connect/Привет 🌍"),
    [badImage, setBadImage] = useState(true),
    [requests, setRequests] = useState(0);
  const items = mediaItems.filter((item) => !(removed && item.id === "south"));
  const choose = (id: string | null) => {
    setRequests((count) => count + 1);
    if (!reject) setSelected(id);
  };
  return (
    <Stack gap={4} style={{ minWidth: 0 }}>
      <Stack direction="row" wrap>
        <Button onClick={() => setReject(!reject)}>Reject changes</Button>
        <Button onClick={() => setRemoved(!removed)}>Remove South</Button>
        <Button onClick={() => setDisabled(!disabled)}>Disable codes</Button>
        <Button onClick={() => setCancelReset(!cancelReset)}>Cancel reset</Button>
        <Button onClick={() => setBadImage(!badImage)}>Replace image source</Button>
      </Stack>
      <Heading level={3}>People and images</Heading>
      <Avatar
        name="Анна Ёлкина"
        data-testid="media-avatar"
        src={badImage ? "data:image/png;base64,invalid" : mediaItems[0]?.src}
      />
      <AvatarGroup
        label="Route maintainers"
        maxVisible={2}
        people={[
          { id: "anna", name: "Анна Ёлкина" },
          { id: "max", name: "Max River", src: mediaItems[1]?.src },
          { id: "li", name: "李" },
          { id: "sam", name: "Sam" },
        ]}
      />
      <Thumbnail
        data-testid="media-thumbnail"
        src={badImage ? "data:image/png;base64,invalid" : mediaItems[1]?.src}
        alt="Route preview"
        caption="Load errors preserve a readable image label"
      />
      <ImageGrid
        label="Route gallery"
        items={items}
        interactive
        value={selected}
        onValueChange={choose}
        onItemActivate={() => setOpen(true)}
      />
      <output aria-label="Selected media">{selected ?? "none"}</output>
      <output aria-label="Media requests">{requests}</output>
      <Button onClick={() => setOpen(true)}>Open viewer</Button>
      <Lightbox
        items={items}
        open={open}
        onOpenChange={setOpen}
        value={selected}
        onValueChange={choose}
        title="Route photographs"
        footer={<Button onClick={() => setRemoved(!removed)}>Remove South inside viewer</Button>}
      />
      <Heading level={3}>Native code entry and QR exchange</Heading>
      <form
        id="media-form"
        onReset={(event) => {
          if (cancelReset) event.preventDefault();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setPayload(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <fieldset disabled={disabled}>
          <legend>Connection codes</legend>
          <Stack gap={3}>
            <Field label="Connection code" required>
              {(field) => (
                <PinInput
                  {...field}
                  name="pin"
                  defaultValue="12"
                  length={6}
                  onComplete={() => setComplete((count) => count + 1)}
                />
              )}
            </Field>
            <Field label="Controlled code">
              {(field) => (
                <PinInput
                  {...field}
                  name="controlled"
                  length={4}
                  value={code}
                  onValueChange={(next) => {
                    if (!reject) setCode(next);
                  }}
                  onComplete={() => setComplete((count) => count + 1)}
                />
              )}
            </Field>
            <Field label="Recovery code">
              {(field) => (
                <PinInput {...field} name="recovery" alphabet="alphanumeric" length={4} defaultValue="ab" />
              )}
            </Field>
            <Stack direction="row" wrap>
              <Button type="submit">Submit codes</Button>
              <Button type="reset">Reset codes</Button>
            </Stack>
          </Stack>
        </fieldset>
      </form>
      <Field label="External code">
        {(field) => <PinInput {...field} form="media-form" name="external" defaultValue="9999" length={4} />}
      </Field>
      <output aria-label="Media form payload">{payload}</output>
      <output aria-label="Code completions">{complete}</output>
      <Field label="QR payload">
        {(field) => <Input {...field} value={qr} onChange={(event) => setQr(event.currentTarget.value)} />}
      </Field>
      <QrCode value={qr} label="Connection QR" data-testid="media-qr" />
      <Button>After media</Button>
    </Stack>
  );
}
