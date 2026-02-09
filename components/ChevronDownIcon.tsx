import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ChevronDownIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = '#6B6B6B',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill={color}>
      <Path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"/>
    </Svg>
  );
};

