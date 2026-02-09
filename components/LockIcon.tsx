import React from 'react';
import Svg, { Path, G, ClipPath, Defs, Rect } from 'react-native-svg';

export const LockIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = '#6B6B6B',
}) => {
  return (
    <Svg width={size} height={16} viewBox="0 0 15 16" fill="none">
      <G clipPath="url(#clip0_9_1253)">
        <Path
          d="M11.8132 7.83923H3.10872C2.42196 7.83923 1.86523 8.39596 1.86523 9.08272V13.4349C1.86523 14.1217 2.42196 14.6784 3.10872 14.6784H11.8132C12.4999 14.6784 13.0566 14.1217 13.0566 13.4349V9.08272C13.0566 8.39596 12.4999 7.83923 11.8132 7.83923Z"
          stroke={color}
          strokeWidth="1.24349"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M4.35229 7.83923V5.35225C4.35229 4.52777 4.67982 3.73705 5.26282 3.15405C5.84582 2.57106 6.63653 2.24353 7.46102 2.24353C8.2855 2.24353 9.07622 2.57106 9.65922 3.15405C10.2422 3.73705 10.5697 4.52777 10.5697 5.35225V7.83923"
          stroke={color}
          strokeWidth="1.24349"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_9_1253">
          <Rect width="14.9219" height="15.9961" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};


