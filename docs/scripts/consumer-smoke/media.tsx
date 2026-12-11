import { useState } from "react";
import { Avatar, AvatarGroup, Button, Field, ImageGrid, Lightbox, PinInput, QrCode, Thumbnail } from "rootik";

const image = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="teal"/></svg>')}`;
const items = [
  { id: "one", src: image, alt: "Installed first photograph" },
  { id: "two", src: image, alt: "Installed second photograph" },
];
export function ConsumerMedia() {
  const [open, setOpen] = useState(false),
    [value, setValue] = useState<string | null>("one"),
    [payload, setPayload] = useState("");
  return (
    <section aria-label="Installed media">
      <Avatar name="Анна Ёлкина" />
      <AvatarGroup
        people={[
          { id: "a", name: "A" },
          { id: "b", name: "B" },
        ]}
        maxVisible={1}
      />
      <Thumbnail src={image} alt="Installed image preview" />
      <ImageGrid
        items={items}
        interactive
        value={value}
        onValueChange={setValue}
        onItemActivate={() => setOpen(true)}
      />
      <Button onClick={() => setOpen(true)}>Installed image viewer</Button>
      <Lightbox
        items={items}
        open={open}
        onOpenChange={setOpen}
        value={value}
        onValueChange={setValue}
        title="Installed photographs"
      />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPayload(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Field label="Installed OTP" required>
          {(field) => <PinInput {...field} name="otp" defaultValue="12" length={4} />}
        </Field>
        <Button type="submit">Installed code submit</Button>
        <Button type="reset">Installed code reset</Button>
      </form>
      <output aria-label="Installed media payload">{payload}</output>
      <QrCode value="Привет 🌍" label="Installed QR" />
    </section>
  );
}
