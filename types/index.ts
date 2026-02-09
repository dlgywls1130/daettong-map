export type Continent =
  | 'Asia'
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Antarctica'
  | 'Europe'
  | 'Australia';

export type ContinentFilter = 'All' | Continent;

export interface LocationOption {
  label: string;
  value: string;
  lat?: number;
  lng?: number;
  geonameId?: number;
  bbox?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

// 청결도 레벨: 1-5 사이의 숫자 (0.5 단위 허용, 예: 1, 1.5, 2, 2.5, ..., 5)
export type CleanlinessLevel = number;

export type GenderSeparation = 'Separated' | 'Shared';

export type AccessCode = 'Free Access' | 'Code Required';

export type PlaceType =
  | 'Public Restroom'
  | 'Cafe'
  | 'Restaurant'
  | 'Shopping Mall'
  | 'Tourist Spot'
  | 'Metro Station'
  | 'Park'
  | 'Hotel'
  | 'Etc';

export type AtmosphereTag =
  | 'Clean'
  | 'Modern'
  | 'Old'
  | 'Narrow'
  | 'Bright'
  | 'Spacious'
  | 'Cozy'
  | 'Quiet';

export interface Place {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  continent: Continent;
  placeType?: PlaceType;
  country?: string; // Country
  adminArea?: string; // Region (State / Province)
  locality?: string; // City (District)
  addressLabel?: string; // 표시용 주소(역지오코딩 결과)
  cleanlinessLevel: CleanlinessLevel;
  genderSeparation: GenderSeparation;
  accessCode: AccessCode;
  atmosphereTags: AtmosphereTag[];
  notes?: string;
  createdAt: number;
  updatedAt: number;
  /**
   * legacy: 이전 버전에서 사용하던 지역 값(Korea/Asia/Europe/Africa)
   * AsyncStorage에 남아있을 수 있어, 로드 시 continent로 마이그레이션합니다.
   */
  region?: string;
}

