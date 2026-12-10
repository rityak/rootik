import { useEffect, useRef, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { useMergedRefs } from "../lib/merge-refs";
import { ColorPreview } from "./color-preview";
import {
  type ColorValue,
  colorHex,
  colorText,
  emptyColorSeed,
  normalizedColor,
  parsedColor,
} from "./color-value";
import { Fieldset } from "./fieldset";
import { Field, Input, type InputProps } from "./form";
import { useFormReset, useNativeDisabled } from "./form-control";
import { NumberInput } from "./number-input";
import { Slider } from "./slider";

type Channel = "l" | "c" | "h" | "alpha";
type Channels = Readonly<Record<Channel, number | null>>;
export interface ColorPickerProps
  extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "start" | "end"> {
  readonly value?: ColorValue | null;
  readonly defaultValue?: ColorValue | null;
  readonly onValueChange?: (value: ColorValue | null) => void;
  readonly nativeLabel?: string;
  readonly channelsLabel?: string;
  readonly channelLabels?: Partial<Readonly<Record<Channel, string>>>;
  readonly invalidColorLabel?: string;
  readonly invalidValueLabel?: string;
  readonly requiredLabel?: string;
}
function channelValues(color: ColorValue): Channels {
  return {
    l: Number((color.l * 100).toFixed(2)),
    c: color.c,
    h: color.h,
    alpha: Number((color.alpha * 100).toFixed(1)),
  };
}
function channelsColor(channels: Channels): ColorValue | null {
  const { l, c, h, alpha } = channels;
  if (
    l === null ||
    c === null ||
    h === null ||
    alpha === null ||
    ![l, c, h, alpha].every(Number.isFinite) ||
    l < 0 ||
    l > 100 ||
    c < 0 ||
    c > 0.37 ||
    h < 0 ||
    h > 360 ||
    alpha < 0 ||
    alpha > 100
  )
    return null;
  return normalizedColor({ l: l / 100, c, h, alpha: alpha / 100 });
}
export function ColorPicker({
  ref,
  value,
  defaultValue = null,
  onValueChange,
  nativeLabel = "Choose color",
  channelsLabel = "Color channels",
  channelLabels,
  invalidColorLabel = "Use a valid hex, rgb or oklch color",
  invalidValueLabel = "Color channels must be finite",
  requiredLabel = "Choose a color",
  name,
  form,
  disabled = false,
  readOnly = false,
  required = false,
  clearable = false,
  onClear,
  clearLabel = "Clear color",
  onKeyDown,
  ...rest
}: ColorPickerProps) {
  const state = useControllableState(value, defaultValue, onValueChange);
  const current = normalizedColor(state.current);
  const key = colorText(current);
  const invalidValue = state.current !== null && !current;
  const [textDraft, setTextDraft] = useState<{ key: string; text: string } | null>(null);
  const [channelDraft, setChannelDraft] = useState<{ key: string; channels: Channels } | null>(null);
  const text = textDraft?.key === key ? textDraft.text : key;
  const channels =
    channelDraft?.key === key ? channelDraft.channels : channelValues(current ?? emptyColorSeed);
  const badText = !!text.trim() && !parsedColor(text);
  const message = invalidValue
    ? invalidValueLabel
    : badText
      ? invalidColorLabel
      : required && !current
        ? requiredLabel
        : "";
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const merged = useMergedRefs(ref, setInput);
  const inactive = useNativeDisabled(input, disabled);
  const channelRoot = useRef<HTMLFieldSetElement>(null);
  const labels = { l: "Lightness", c: "Chroma", h: "Hue", alpha: "Opacity", ...channelLabels };
  useEffect(() => {
    input?.setCustomValidity(message);
  }, [input, message]);
  useFormReset(input, () => {
    const raw = state.reset();
    const next = normalizedColor(raw);
    setTextDraft(null);
    setChannelDraft(null);
    if (input) {
      input.value = colorText(next);
      input.setCustomValidity(
        raw !== null && !next ? invalidValueLabel : required && !next ? requiredLabel : "",
      );
    }
  });
  const allowed = () => !!input && !input.matches(":disabled") && !readOnly;
  const commit = (next: ColorValue | null) => {
    if (!allowed()) return;
    if (colorText(next) !== key || invalidValue) state.set(next);
    const actual = value === undefined ? next : current;
    const actualKey = colorText(actual);
    setTextDraft({ key: actualKey, text: actualKey });
    setChannelDraft(null);
    input?.setCustomValidity(
      value !== undefined && invalidValue ? invalidValueLabel : required && !actual ? requiredLabel : "",
    );
  };
  const commitText = () => {
    if (!badText) commit(text.trim() ? parsedColor(text) : null);
  };
  const updateChannel = (channel: Channel, next: number | null) => {
    if (!allowed()) return;
    const fields = { ...channels, [channel]: next };
    setChannelDraft({ key, channels: fields });
    const nextColor = channelsColor(fields);
    if (nextColor) commit(nextColor);
  };
  const cancelDraft = () => {
    setTextDraft(null);
    setChannelDraft(null);
    if (input) {
      input.value = key;
      input.setCustomValidity(invalidValue ? invalidValueLabel : required && !current ? requiredLabel : "");
    }
  };
  const dirty = text !== key || !!(channelDraft && channelDraft.key === key);
  return (
    <div className="rk-color-picker">
      <Input
        {...rest}
        ref={merged}
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        value={text}
        aria-required={required || undefined}
        aria-invalid={rest["aria-invalid"] || badText || invalidValue || undefined}
        placeholder={rest.placeholder ?? "#RRGGBB or oklch(...)"}
        clearable={clearable && !readOnly}
        clearLabel={clearLabel}
        onClear={() => {
          commit(null);
          onClear?.();
        }}
        onChange={(event) => setTextDraft({ key, text: event.currentTarget.value })}
        onBlur={(event) => {
          rest.onBlur?.(event);
          if (!event.defaultPrevented) commitText();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing) return;
          if (event.key === "Enter") {
            event.preventDefault();
            commitText();
            if (badText) input?.reportValidity();
          } else if (event.key === "Escape" && dirty) {
            event.preventDefault();
            event.stopPropagation();
            cancelDraft();
          }
        }}
        start={
          <label className="rk-color-native" title={nativeLabel}>
            <ColorPreview value={current} />
            <input
              type="color"
              aria-label={nativeLabel}
              form={form}
              disabled={inactive || readOnly}
              value={colorHex(current ?? emptyColorSeed)}
              onChange={(event) => {
                const rgb = parsedColor(event.currentTarget.value);
                if (rgb) commit({ ...rgb, alpha: current?.alpha ?? 1 });
              }}
            />
          </label>
        }
      />
      <Fieldset
        ref={channelRoot}
        form={form}
        legend={channelsLabel}
        className="rk-color-channel-group"
        disabled={disabled}
        onKeyDown={(event) => {
          if (event.key === "Escape" && dirty && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            cancelDraft();
          }
        }}
      >
        <div className="rk-color-channels">
          {(["l", "c", "h", "alpha"] as const).map((channel) => (
            <Field key={channel} label={labels[channel]}>
              {(binding) => (
                <NumberInput
                  {...binding}
                  form={form}
                  disabled={disabled}
                  readOnly={readOnly}
                  required
                  hideStepper
                  value={channels[channel]}
                  min={0}
                  max={channel === "c" ? 0.37 : channel === "h" ? 360 : 100}
                  step={channel === "c" ? 0.0001 : channel === "l" ? 0.01 : 0.1}
                  unit={channel === "l" || channel === "alpha" ? "%" : channel === "h" ? "°" : undefined}
                  onValueChange={(next) => updateChannel(channel, next)}
                />
              )}
            </Field>
          ))}
        </div>
        <Slider
          form={form}
          aria-label={`${labels.alpha} slider`}
          min={0}
          max={100}
          step={0.1}
          value={channels.alpha ?? (current?.alpha ?? 1) * 100}
          disabled={inactive || readOnly}
          onValueChange={(next) => updateChannel("alpha", next)}
        />
      </Fieldset>
      <input type="hidden" name={name} form={form} value={key} disabled={inactive} />
    </div>
  );
}
