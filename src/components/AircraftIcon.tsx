import Svg, { Path, Polygon } from 'react-native-svg';

interface AircraftIconProps {
  size?: number;
  color?: string;
  heading?: number;
}

export function AircraftIcon({
  size = 48,
  color = '#F8FAFC',
  heading = 0,
}: AircraftIconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{ transform: [{ rotate: `${heading}deg` }] }}
    >
      <Path
        d="M32 4 L38 24 L58 30 L38 36 L38 48 L44 54 L32 50 L20 54 L26 48 L26 36 L6 30 L26 24 Z"
        fill={color}
        opacity={0.95}
      />
      <Polygon
        points="32,8 34,22 32,20 30,22"
        fill="#38BDF8"
        opacity={0.8}
      />
    </Svg>
  );
}
