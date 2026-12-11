import { useEffect, useRef, useState } from "react";
import {
  type ArtworkVariant,
  Button,
  Input,
  MotionLayer,
  RollingNumber,
  RootikProvider,
  Stack,
  SvgArtwork,
  SvgBackdrop,
  SvgSurface,
  TextShimmer,
} from "../index";
export function ArtworkMotionDemo() {
  const [value, setValue] = useState(120),
    [visible, setVisible] = useState(true),
    [active, setActive] = useState(true),
    [variant, setVariant] = useState<ArtworkVariant>("circuit"),
    [clicks, setClicks] = useState(0),
    [tags, setTags] = useState("");
  const artwork = useRef<SVGSVGElement>(null),
    backdrop = useRef<HTMLDivElement>(null),
    surface = useRef<HTMLDivElement>(null),
    motion = useRef<HTMLDivElement>(null),
    number = useRef<HTMLSpanElement>(null),
    shimmer = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    setTags(
      [artwork.current, backdrop.current, surface.current, motion.current, number.current, shimmer.current]
        .map((node) => node?.tagName ?? "none")
        .join(","),
    );
  }, []);
  return (
    <Stack gap={4} style={{ minWidth: 0 }}>
      <Stack direction="row" wrap>
        <Button onClick={() => setValue((previous) => previous + 1)}>Increment number</Button>
        <Button onClick={() => setValue(-1234.5)}>Signed number</Button>
        <Button onClick={() => setValue(0)}>Zero number</Button>
        <Button onClick={() => setValue(Number.NaN)}>Missing number</Button>
        <Button onClick={() => setValue(Number.MAX_VALUE)}>Extreme number</Button>
        <Button onClick={() => setVisible(!visible)}>Toggle motion content</Button>
        <Button onClick={() => setActive(!active)}>Toggle sheen</Button>
        <Button
          onClick={() =>
            setVariant(variant === "circuit" ? "grid" : variant === "grid" ? "orbits" : "circuit")
          }
        >
          Cycle artwork
        </Button>
      </Stack>
      <output aria-label="Artwork native refs">{tags}</output>
      <SvgArtwork
        ref={artwork}
        variant={variant}
        decorative={false}
        label="Network artwork"
        data-testid="named-artwork"
        style={{ maxHeight: "12em" }}
      />
      <SvgArtwork decorative data-testid="decorative-artwork" style={{ height: "2em" }} />
      <div style={{ position: "relative", minHeight: "6em" }}>
        <SvgBackdrop ref={backdrop} variant={variant} data-testid="standalone-artwork-backdrop" />
        <span>Static semantic backdrop</span>
      </div>
      <SvgSurface
        ref={surface}
        artwork={variant}
        material="workspace"
        border
        padding="md"
        data-testid="artwork-surface"
      >
        <Stack gap={2}>
          <TextShimmer ref={shimmer} active={active} data-testid="main-shimmer">
            Synchronizing routes
          </TextShimmer>
          <Button onClick={() => setClicks((count) => count + 1)}>Foreground action</Button>
          <output aria-label="Artwork foreground clicks">{clicks}</output>
        </Stack>
      </SvgSurface>
      <MotionLayer ref={motion} visible={visible} data-testid="main-motion">
        <Input aria-label="Preserved motion draft" defaultValue="retained" />
      </MotionLayer>
      <RollingNumber
        ref={number}
        value={value}
        data-testid="main-rolling-number"
        style={{ fontSize: "2em", overflowWrap: "anywhere", maxWidth: "100%" }}
      />
      <RootikProvider clarity="minimal" data-testid="outer-decor-provider">
        <TextShimmer data-testid="outer-shimmer">Outer plain text</TextShimmer>
        <SvgBackdrop data-testid="outer-artwork-backdrop" />
        <RootikProvider clarity="rich" data-testid="inner-decor-provider">
          <TextShimmer data-testid="inner-shimmer">Inner sheen</TextShimmer>
          <MotionLayer data-testid="inner-motion">Nested motion content</MotionLayer>
        </RootikProvider>
      </RootikProvider>
      <Button>After artwork and motion</Button>
    </Stack>
  );
}
