import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const PlusIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = '#2D2D2D',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.99683 11.9922H18.9877"
        stroke={color}
        strokeWidth="2.49837"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11.9922 4.99677V18.9877"
        stroke={color}
        strokeWidth="2.49837"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};


