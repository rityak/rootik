#!/usr/bin/env python3
"""WCAG contrast arithmetic for supplied sRGB colors, not a rendered UI audit."""
import json
import math
import sys


def number(value, lower, upper, label):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{label} must be a number")
    if not math.isfinite(value) or not lower <= value <= upper:
        raise ValueError(f"{label} must be finite within {lower}..{upper}")
    return float(value)


def color(value, label):
    if not isinstance(value, list) or len(value) not in (3, 4):
        raise ValueError(f"{label} must be [r,g,b] or [r,g,b,alpha]")
    channels = [number(channel, 0, 255, label) for channel in value[:3]]
    alpha = number(value[3], 0, 1, f"{label} alpha") if len(value) == 4 else 1.0
    return channels, alpha


def luminance(rgb):
    def linear(channel):
        channel /= 255
        return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4
    return sum(weight * linear(channel) for weight, channel in zip((0.2126, 0.7152, 0.0722), rgb))


def measure(payload):
    if not isinstance(payload, dict) or set(payload) != {"foreground", "background", "required"}:
        raise ValueError("Supply exactly foreground, background and required")
    foreground, alpha = color(payload["foreground"], "foreground")
    background, background_alpha = color(payload["background"], "background")
    if background_alpha != 1:
        raise ValueError("Background must already be composited to opaque sRGB")
    required = number(payload["required"], 1, 21, "required ratio")
    painted = [front * alpha + back * (1 - alpha) for front, back in zip(foreground, background)]
    a, b = luminance(painted), luminance(background)
    ratio = (max(a, b) + 0.05) / (min(a, b) + 0.05)
    return {"ratio": ratio, "required": required, "passes": ratio >= required,
            "composited_foreground": painted, "background": background}


def main():
    try:
        result = measure(json.load(sys.stdin))
    except (ValueError, TypeError, OverflowError) as error:
        print(json.dumps({"error": str(error)}), file=sys.stderr)
        return 2
    print(json.dumps(result, allow_nan=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
