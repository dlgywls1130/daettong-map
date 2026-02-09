import React from 'react';
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg';

export const WaterDropIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 14,
  color = '#4FC3F7',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <G clipPath="url(#clip0_9_24)">
        <Path
          d="M6.99223 12.819C8.07399 12.819 9.11144 12.3893 9.87636 11.6244C10.6413 10.8594 11.071 9.82199 11.071 8.74023C11.071 7.57487 10.4883 6.46777 9.32296 5.53548C8.15759 4.60319 7.28357 3.20475 6.99223 1.74805C6.70089 3.20475 5.82686 4.60319 4.6615 5.53548C3.49613 6.46777 2.91345 7.57487 2.91345 8.74023C2.91345 9.82199 3.34318 10.8594 4.1081 11.6244C4.87302 12.3893 5.91047 12.819 6.99223 12.819Z"
          stroke={color}
          strokeWidth="1.16536"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_9_24">
          <Rect width="13.9844" height="13.9844" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

