import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ArrowDownIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = '#9B9B9B',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8.99414 17.9883L14.9902 11.9922L8.99414 5.99609"
        stroke={color}
        strokeWidth="1.9987"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};


