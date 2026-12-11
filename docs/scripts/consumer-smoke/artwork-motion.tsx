import { useState } from "react";
import {
  Button,
  Input,
  MotionLayer,
  RollingNumber,
  SvgArtwork,
  SvgBackdrop,
  SvgSurface,
  TextShimmer,
} from "rootik";
export function ConsumerArtworkMotion() {
  const [visible, setVisible] = useState(true),
    [value, setValue] = useState(120);
  return (
    <section aria-label="Installed artwork and motion">
      <SvgArtwork decorative={false} label="Installed network artwork" />
      <div style={{ position: "relative", height: "4em" }}>
        <SvgBackdrop variant="grid" />
      </div>
      <SvgSurface artwork="orbits" material="workspace" padding="md">
        <TextShimmer>Installed sheen text</TextShimmer>
      </SvgSurface>
      <Button onClick={() => setVisible(!visible)}>Installed toggle motion</Button>
      <MotionLayer visible={visible}>
        <Input aria-label="Installed motion draft" defaultValue="retained" />
      </MotionLayer>
      <Button onClick={() => setValue((previous) => previous + 1)}>Installed increment number</Button>
      <RollingNumber value={value} data-testid="installed-rolling-number" />
    </section>
  );
}
