# 대똥여지도 (Daeddong Yeojido)

개인 화장실 위치 기록 앱 - Expo와 React Native로 제작된 지도 기반 화장실 위치 저장 앱입니다.

## 주요 기능

- 🗺️ **지도 기반 화장실 위치 표시**: Google Maps를 사용하여 저장된 화장실 위치를 마커로 표시
- 📝 **장소 추가/편집**: 화장실 정보를 상세하게 기록
- 📋 **리스트 뷰**: 저장된 모든 장소를 리스트로 확인
- 🏷️ **지역 필터링**: Korea, Asia, Europe, Africa 등 지역별 필터링
- 💧 **청결도 레벨**: 1-5단계 청결도 표시
- 🚻 **상세 정보**: 성별 분리 여부, 접근 코드 필요 여부, 분위기 태그 등

## 기술 스택

- **Expo** ~51.0.0
- **React Native** 0.74.0
- **TypeScript**
- **React Navigation** (Stack Navigator)
- **React Native Maps** (Google Maps)
- **AsyncStorage** (로컬 데이터 저장)
- **Expo Location** (위치 정보)

## 설치 및 실행

### 사전 요구사항

- Node.js (v16 이상)
- npm 또는 yarn
- Expo CLI (`npm install -g expo-cli`)
- Google Maps API Key (Android/iOS)

### 설치

```bash
# 의존성 설치
npm install

# 또는
yarn install
```

### Google Maps API Key 설정

1. `app.json` 파일을 열어서 `YOUR_GOOGLE_MAPS_API_KEY`를 실제 API 키로 교체하세요.

```json
"android": {
  "config": {
    "googleMaps": {
      "apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
    }
  }
}
```

2. iOS의 경우 `app.json`의 `ios` 섹션에도 API 키를 추가해야 할 수 있습니다.

### 실행

```bash
# 개발 서버 시작
npm start

# 또는 특정 플랫폼으로 실행
npm run android
npm run ios
```

## 프로젝트 구조

```
├── App.tsx                 # 메인 앱 컴포넌트 및 네비게이션
├── components/             # 재사용 가능한 컴포넌트
│   ├── SplashScreen.tsx   # 스플래시 스크린
│   └── PlaceBottomSheet.tsx # 장소 정보 bottom sheet
├── screens/               # 화면 컴포넌트
│   ├── MapScreen.tsx      # 지도 화면
│   ├── PlaceListScreen.tsx # 리스트 화면
│   ├── PlaceDetailScreen.tsx # 상세 화면
│   └── AddPlaceScreen.tsx # 추가/편집 화면
├── types/                 # TypeScript 타입 정의
│   └── index.ts
├── utils/                 # 유틸리티 함수
│   └── storage.ts         # AsyncStorage 관련 함수
└── constants/             # 상수
    └── theme.ts           # 테마 및 스타일 상수
```

## 주요 기능 설명

### 장소 정보

각 장소는 다음 정보를 포함합니다:

- **이름**: 장소 이름
- **위치**: 위도/경도 좌표
- **지역**: Korea, Asia, Europe, Africa 중 선택
- **청결도 레벨**: 1-5단계 (물방울 아이콘으로 표시)
- **성별 분리**: Separated / Shared
- **접근 코드**: Free Access / Code Required
- **분위기 태그**: Clean, Modern, Old, Narrow, Bright, Spacious, Cozy, Quiet
- **메모**: 추가 정보 (선택사항)

### 데이터 저장

모든 데이터는 AsyncStorage를 사용하여 로컬에 저장됩니다. 인증이나 서버가 필요하지 않습니다.

## UI/UX 특징

- 깔끔하고 미니멀한 디자인
- 부드러운 둥근 컴포넌트
- 파스텔 색상 팔레트
- 친근한 사용자 인터페이스

## 라이선스

이 프로젝트는 개인 사용 목적으로 제작되었습니다.

