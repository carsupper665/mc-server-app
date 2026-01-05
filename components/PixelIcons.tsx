import Svg, { Rect } from "react-native-svg";
import { useTheme } from "../lib/theme";

type PixelIconProps = {
  size?: number;
  color?: string;
  secondary?: string;
};

function useColors(color?: string, secondary?: string) {
  const { theme } = useTheme();
  return {
    primary: color || theme.colors.text,
    secondary: secondary || theme.colors.accentAlt,
  };
}

export function PixelIconServer({ size = 20, color, secondary }: PixelIconProps) {
  const { primary, secondary: alt } = useColors(color, secondary);
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x="1" y="3" width="14" height="4" fill={alt} />
      <Rect x="1" y="9" width="14" height="4" fill={primary} />
      <Rect x="3" y="4" width="2" height="2" fill={primary} />
      <Rect x="6" y="4" width="2" height="2" fill={primary} />
      <Rect x="3" y="10" width="2" height="2" fill={alt} />
      <Rect x="6" y="10" width="2" height="2" fill={alt} />
    </Svg>
  );
}

export function PixelIconPower({ size = 18, color, secondary }: PixelIconProps) {
  const { primary, secondary: alt } = useColors(color, secondary);
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x="7" y="1" width="2" height="5" fill={primary} />
      <Rect x="3" y="4" width="2" height="2" fill={alt} />
      <Rect x="11" y="4" width="2" height="2" fill={alt} />
      <Rect x="2" y="6" width="2" height="4" fill={alt} />
      <Rect x="12" y="6" width="2" height="4" fill={alt} />
      <Rect x="4" y="10" width="8" height="2" fill={alt} />
    </Svg>
  );
}

export function PixelIconTerminal({ size = 20, color, secondary }: PixelIconProps) {
  const { primary, secondary: alt } = useColors(color, secondary);
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x="1" y="2" width="14" height="12" fill={primary} />
      <Rect x="2" y="3" width="12" height="10" fill={alt} />
      <Rect x="4" y="6" width="2" height="2" fill={primary} />
      <Rect x="7" y="8" width="5" height="1" fill={primary} />
    </Svg>
  );
}

export function PixelIconPlus({ size = 18, color, secondary }: PixelIconProps) {
  const { primary, secondary: alt } = useColors(color, secondary);
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x="7" y="2" width="2" height="12" fill={primary} />
      <Rect x="2" y="7" width="12" height="2" fill={alt} />
    </Svg>
  );
}

export function PixelIconCog({ size = 18, color, secondary }: PixelIconProps) {
  const { primary, secondary: alt } = useColors(color, secondary);
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x="6" y="2" width="4" height="2" fill={primary} />
      <Rect x="6" y="12" width="4" height="2" fill={primary} />
      <Rect x="2" y="6" width="2" height="4" fill={primary} />
      <Rect x="12" y="6" width="2" height="4" fill={primary} />
      <Rect x="5" y="5" width="6" height="6" fill={alt} />
    </Svg>
  );
}

export function PixelIconBackup({ size = 18, color, secondary }: PixelIconProps) {
  const { primary, secondary: alt } = useColors(color, secondary);
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x="2" y="3" width="12" height="8" fill={primary} />
      <Rect x="4" y="5" width="8" height="4" fill={alt} />
      <Rect x="6" y="11" width="4" height="2" fill={primary} />
    </Svg>
  );
}

export function PixelIconUpload({ size = 18, color, secondary }: PixelIconProps) {
  const { primary, secondary: alt } = useColors(color, secondary);
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x="7" y="3" width="2" height="7" fill={primary} />
      <Rect x="5" y="5" width="2" height="2" fill={alt} />
      <Rect x="9" y="5" width="2" height="2" fill={alt} />
      <Rect x="3" y="11" width="10" height="2" fill={primary} />
    </Svg>
  );
}
