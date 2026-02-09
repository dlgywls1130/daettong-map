export const colors = {
  primary: '#FFB6C1', // 연한 핑크
  primaryDark: '#FF91A4',
  secondary: '#B0E0E6', // 연한 블루
  background: '#FFFFFF',
  surface: '#F8F8F8',
  text: '#333333',
  textLight: '#666666',
  border: '#E0E0E0',
  success: '#A8E6CF',
  warning: '#FFD3A5',
  error: '#FFAAA5',
  waterDrop: '#87CEEB', // 청결도 표시용 블루
  tag: '#FFF9C4', // 태그 배경용 노란색
  genderSeparated: '#E8F4FD', // Gender Separation 선택용 파란색
  accessFree: '#B4E3CC', // Free Access 선택용 초록색
  atmosphereClean: '#FFF4B8', // Clean 태그 선택용 노란색
  inputBackground: '#F5F5F5', // Input 배경색
  placeTypeActive: '#FFE8E8', // Place Type 선택 시 배경색
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const typography = {
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
};

