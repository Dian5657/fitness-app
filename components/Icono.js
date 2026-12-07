import Svg, { Circle, Line, Path, Polyline, Rect } from "react-native-svg";

export default function Icono({ name, size = 24, color = "#111827" }) {
  const strokeProps = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    fill: "none",
  };

  switch (name) {
    case "inicio":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z"
            {...strokeProps}
          />
        </Svg>
      );

    case "entrenar":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="7" y1="12" x2="17" y2="12" {...strokeProps} />
          <Rect x="4.5" y="7" width="2.5" height="10" rx="1" {...strokeProps} />
          <Rect x="17" y="7" width="2.5" height="10" rx="1" {...strokeProps} />
          <Rect x="2" y="9" width="2.5" height="6" rx="0.8" {...strokeProps} />
          <Rect x="19.5" y="9" width="2.5" height="6" rx="0.8" {...strokeProps} />
        </Svg>
      );

    case "historial":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 12a9 9 0 1 0 3-6.7L3 8" {...strokeProps} />
          <Polyline points="3 3 3 8 8 8" {...strokeProps} />
          <Polyline points="12 7 12 12 15.5 14" {...strokeProps} />
        </Svg>
      );

    case "descanso":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="10" y1="2" x2="14" y2="2" {...strokeProps} />
          <Line x1="12" y1="2" x2="12" y2="5" {...strokeProps} />
          <Circle cx="12" cy="13.5" r="7.5" {...strokeProps} />
          <Line x1="12" y1="13.5" x2="15.5" y2="10" {...strokeProps} />
          <Line x1="17.5" y1="7" x2="19.5" y2="5.5" {...strokeProps} />
        </Svg>
      );

    case "ejercicios":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="9" y1="6" x2="20" y2="6" {...strokeProps} />
          <Line x1="9" y1="12" x2="20" y2="12" {...strokeProps} />
          <Line x1="9" y1="18" x2="20" y2="18" {...strokeProps} />
          <Circle cx="4.5" cy="6" r="1.2" fill={color} />
          <Circle cx="4.5" cy="12" r="1.2" fill={color} />
          <Circle cx="4.5" cy="18" r="1.2" fill={color} />
        </Svg>
      );

    case "salir":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
            {...strokeProps}
          />
          <Polyline points="16 17 21 12 16 7" {...strokeProps} />
          <Line x1="21" y1="12" x2="9" y2="12" {...strokeProps} />
        </Svg>
      );

    default:
      return null;
  }
}
