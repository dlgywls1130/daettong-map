import React from 'react';
import Svg, { Circle, Path, Line } from 'react-native-svg';

export const MyLocationIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = '#2D2D2D',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* 중심 점 */}
      <Circle cx="12" cy="12" r="2" fill={color} />
      {/* 외부 링 */}
      <Circle cx="12" cy="12" r="8" stroke={color} strokeWidth="2" fill="none" />
      {/* 상단 선 */}
      <Line x1="12" y1="2" x2="12" y2="5" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      {/* 하단 선 */}
      <Line x1="12" y1="19" x2="12" y2="22" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      {/* 좌측 선 */}
      <Line x1="2" y1="12" x2="5" y2="12" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      {/* 우측 선 */}
      <Line x1="19" y1="12" x2="22" y2="12" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  );
};

