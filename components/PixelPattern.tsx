import { useMemo } from "react";
import { StyleSheet } from "react-native";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";

type PixelPatternProps = {
  color: string;
  size?: number;
  opacity?: number;
};

export function PixelPattern({ color, size = 12, opacity = 0.12 }: PixelPatternProps) {
  const patternId = useMemo(
    () => `pixel-${Math.random().toString(36).slice(2, 8)}`,
    []
  );

  const pixelSize = Math.max(2, Math.round(size / 3));

  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern
          id={patternId}
          width={size}
          height={size}
          patternUnits="userSpaceOnUse"
        >
          <Rect width={size} height={size} fill="transparent" />
          <Rect width={pixelSize} height={pixelSize} fill={color} opacity={opacity} />
          <Rect
            x={size - pixelSize}
            y={size - pixelSize}
            width={pixelSize}
            height={pixelSize}
            fill={color}
            opacity={opacity}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </Svg>
  );
}
