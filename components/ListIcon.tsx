import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ListIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = '#2D2D2D',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.99957 11.9982H3.00957"
        stroke={color}
        strokeWidth="1.9997"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M2.99957 17.9973H3.00957"
        stroke={color}
        strokeWidth="1.9997"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M2.99957 5.99908H3.00957"
        stroke={color}
        strokeWidth="1.9997"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.99878 11.9982H20.9968"
        stroke={color}
        strokeWidth="1.9997"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.99878 17.9973H20.9968"
        stroke={color}
        strokeWidth="1.9997"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.99878 5.99908H20.9968"
        stroke={color}
        strokeWidth="1.9997"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};


