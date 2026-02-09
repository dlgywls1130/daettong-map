import React from 'react';
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg';

export const LocationIconSmall: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = '#FFB8C6',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <G clipPath="url(#clip0_9_583)">
        <Path
          d="M13.3301 6.66504C13.3301 9.99289 9.63831 13.4587 8.39862 14.5291C8.28313 14.616 8.14254 14.6629 7.99805 14.6629C7.85355 14.6629 7.71297 14.616 7.59748 14.5291C6.35778 13.4587 2.66602 9.99289 2.66602 6.66504C2.66602 5.2509 3.22778 3.89467 4.22773 2.89472C5.22768 1.89477 6.5839 1.33301 7.99805 1.33301C9.41219 1.33301 10.7684 1.89477 11.7684 2.89472C12.7683 3.89467 13.3301 5.2509 13.3301 6.66504Z"
          stroke={color}
          strokeWidth="1.33301"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M7.99805 8.66455C9.10235 8.66455 9.99756 7.76934 9.99756 6.66504C9.99756 5.56074 9.10235 4.66553 7.99805 4.66553C6.89375 4.66553 5.99854 5.56074 5.99854 6.66504C5.99854 7.76934 6.89375 8.66455 7.99805 8.66455Z"
          stroke={color}
          strokeWidth="1.33301"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_9_583">
          <Rect width="15.9961" height="15.9961" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};


