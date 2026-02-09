import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  Modal,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { Place, LocationOption, ContinentFilter } from '../types';
import { PlaceBottomSheet } from '../components/PlaceBottomSheet';
import { loadPlaces, deletePlace } from '../utils/storage';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { AddPlaceScreen } from './AddPlaceScreen';
import { SelectField } from '../components/SelectField';
import { ContinentTabs } from '../components/ContinentTabs';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import { ListIcon } from '../components/ListIcon';
import { PlusIcon } from '../components/PlusIcon';
import { MyLocationIcon } from '../components/MyLocationIcon';
import { ChevronDownIcon } from '../components/ChevronDownIcon';
import { styles } from './MapScreen.styles';

// GeoNames API username - 본인의 username으로 변경하세요
const GEONAMES_USER = 'makedit';

// 국가명 매핑 테이블 (한글 ↔ 영문)
const COUNTRY_NAME_MAP: Record<string, string[]> = {
  '대한민국': ['south korea', 'korea', 'republic of korea', 'korea, republic of', '한국'],
  '한국': ['대한민국', 'south korea', 'korea', 'republic of korea'],
  'south korea': ['대한민국', '한국'],
  'korea': ['대한민국', '한국', 'south korea'],
  '일본': ['japan'],
  'japan': ['일본'],
  '중국': ['china', "people's republic of china"],
  'china': ['중국'],
  '미국': ['united states', 'usa', 'united states of america'],
  'united states': ['미국', 'usa'],
  'usa': ['미국', 'united states'],
};

// 국가명이 같은지 확인하는 헬퍼 함수
const isSameCountry = (placeCountry: string, selectedCountry: string): boolean => {
  const placeLower = placeCountry.toLowerCase().trim();
  const selectedLower = selectedCountry.toLowerCase().trim();

  // 정확히 일치
  if (placeLower === selectedLower) return true;

  // 부분 일치
  if (placeLower.includes(selectedLower) || selectedLower.includes(placeLower)) return true;

  // 매핑 테이블 확인
  const placeVariants = COUNTRY_NAME_MAP[placeLower] || [];
  const selectedVariants = COUNTRY_NAME_MAP[selectedLower] || [];

  // 직접 매핑 확인
  if (placeVariants.includes(selectedLower) || selectedVariants.includes(placeLower)) return true;

  // 교차 매핑 확인
  for (const variant of placeVariants) {
    if (variant === selectedLower || selectedLower.includes(variant) || variant.includes(selectedLower)) {
      return true;
    }
  }

  for (const variant of selectedVariants) {
    if (variant === placeLower || placeLower.includes(variant) || variant.includes(placeLower)) {
      return true;
    }
  }

  return false;
};

// ✅ 공통 정규화 (Region/City 매칭 안정화)
const normalizePlaceName = (s?: string | null) => {
  if (!s) return '';
  let x = s.toLowerCase().trim();

  // 공백/하이픈/언더스코어 제거
  x = x.replace(/\s+/g, '').replace(/[-_]/g, '');

  // 영문 행정 접미사 제거 (끝에 붙는 경우가 많음)
  x = x.replace(/(si|do|gun|gu)$/g, '');

  // 한글 행정 접미사 제거
  x = x.replace(
    /(특별자치시|특별자치도|특별시|광역시|자치시|자치도|시|도|군|구)$/g,
    ''
  );

  return x;
};

const isSamePlaceName = (a?: string | null, b?: string | null) => {
  const A = normalizePlaceName(a);
  const B = normalizePlaceName(b);

  // 비교값이 없으면 필터로 막지 않기
  if (!A || !B) return true;

  return A === B || A.includes(B) || B.includes(A);
};

type MapScreenProps = StackScreenProps<RootStackParamList, 'Map'>;

export const MapScreen: React.FC<MapScreenProps> = ({ navigation }) => {
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [selectedContinent, setSelectedContinent] = useState<ContinentFilter>('All');

  const [selectedCountry, setSelectedCountry] = useState<LocationOption | null>(null);
  const [selectedAdminArea, setSelectedAdminArea] = useState<LocationOption | null>(null);
  const [selectedLocality, setSelectedLocality] = useState<LocationOption | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlace, setEditingPlace] = useState<Place | null>(null);

  const [isSelectPanelExpanded, setIsSelectPanelExpanded] = useState(true);

  const [availableCountries, setAvailableCountries] = useState<LocationOption[]>([]);
  const [availableAdminAreas, setAvailableAdminAreas] = useState<LocationOption[]>([]);
  const [availableLocalities, setAvailableLocalities] = useState<LocationOption[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);

  const [bottomSheetHeight, setBottomSheetHeight] = useState(0);

  const mapRef = useRef<MapView>(null);

  const continents: ContinentFilter[] = [
    'All',
    'Asia',
    'Africa',
    'North America',
    'South America',
    'Europe',
    'Australia',
    'Antarctica',
  ];

  useEffect(() => {
    loadPlacesData();
  }, []);

  useEffect(() => {
    if (!selectedPlace) setBottomSheetHeight(0);
  }, [selectedPlace]);

  const continentPresets: Record<ContinentFilter, Region> = {
    All: { latitude: 20, longitude: 0, latitudeDelta: 120, longitudeDelta: 120 },
    Asia: { latitude: 34, longitude: 100, latitudeDelta: 60, longitudeDelta: 60 },
    Africa: { latitude: 2, longitude: 20, latitudeDelta: 55, longitudeDelta: 55 },
    'North America': { latitude: 40, longitude: -100, latitudeDelta: 55, longitudeDelta: 55 },
    'South America': { latitude: -15, longitude: -60, latitudeDelta: 55, longitudeDelta: 55 },
    Europe: { latitude: 54, longitude: 15, latitudeDelta: 35, longitudeDelta: 35 },
    Australia: { latitude: -25, longitude: 133, latitudeDelta: 35, longitudeDelta: 35 },
    Antarctica: { latitude: -82, longitude: 0, latitudeDelta: 50, longitudeDelta: 50 },
  };

  const loadPlacesData = async () => {
    const loadedPlaces = await loadPlaces();
    setPlaces(loadedPlaces);
  };

  // ✅ 마커 필터링 (불일치일 때만 false)
  const filteredPlaces = places.filter((place) => {
    // Country
    if (selectedCountry && place.country) {
      const selectedCountryLabel = selectedCountry.label || '';
      if (selectedCountryLabel && !isSameCountry(place.country, selectedCountryLabel)) {
        console.log(
          `[Filter] Country mismatch: place="${place.country}" vs selected="${selectedCountryLabel}"`
        );
        return false;
      }
    }

    // Region (AdminArea)
    if (selectedAdminArea && place.adminArea) {
      const selectedText = selectedAdminArea.value || selectedAdminArea.label || '';
      if (!isSamePlaceName(place.adminArea, selectedText)) {
        console.log(
          `[Filter] AdminArea mismatch: place="${place.adminArea}" vs selected="${selectedText}"`
        );
        return false;
      }
    }

    // City (Locality)
    if (selectedLocality && place.locality) {
      const selectedText = selectedLocality.value || selectedLocality.label || '';
      if (!isSamePlaceName(place.locality, selectedText)) {
        console.log(
          `[Filter] Locality mismatch: place="${place.locality}" vs selected="${selectedText}"`
        );
        return false;
      }
    }

    return true;
  });

  const moveMapToFilters = (continent: ContinentFilter) => {
    const map = mapRef.current;
    if (!map) return;
    map.animateToRegion(continentPresets[continent], 500);
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => moveMapToFilters(selectedContinent));
    return () => cancelAnimationFrame(id);
  }, [selectedContinent]);

  useEffect(() => {
    if (selectedLocality && selectedLocality.lat && selectedLocality.lng) {
      mapRef.current?.animateToRegion(
        {
          latitude: selectedLocality.lat!,
          longitude: selectedLocality.lng!,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        },
        500
      );
    }
  }, [selectedLocality]);

  const handleMarkerPress = (place: Place) => {
    setSelectedPlace(place);
    mapRef.current?.animateToRegion(
      {
        latitude: place.latitude,
        longitude: place.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      500
    );
  };

  const handleBottomSheetPress = () => {
    if (selectedPlace) {
      navigation.navigate('PlaceDetail', { place: selectedPlace });
      setSelectedPlace(null);
      setBottomSheetHeight(0);
    }
  };

  const handleAddPlace = () => {
    setEditingPlace(null);
    setShowAddModal(true);
  };

  const handleMyLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('권한 필요', '위치 권한이 필요합니다.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      mapRef.current?.animateToRegion(
        {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('오류', '위치를 가져올 수 없습니다.');
    }
  };

  const handleEditPlace = (place: Place) => {
    setEditingPlace(place);
    setShowAddModal(true);
  };

  const handleDeletePlace = (placeId: string) => {
    Alert.alert('장소 삭제', '이 장소를 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await deletePlace(placeId);
          loadPlacesData();
          setSelectedPlace(null);
        },
      },
    ]);
  };

  const handlePlaceSaved = () => {
    setShowAddModal(false);
    setEditingPlace(null);
    loadPlacesData();
  };

  const initialRegion: Region = {
    latitude: 37.5665,
    longitude: 126.978,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };

  // 국가로 지도 이동
  const moveMapToCountry = async (country: LocationOption) => {
    try {
      const map = mapRef.current;
      if (!map) return;

      if (country.bbox) {
        const { north, south, east, west } = country.bbox;
        map.fitToCoordinates(
          [
            { latitude: north, longitude: east },
            { latitude: south, longitude: west },
          ],
          {
            edgePadding: { top: 120, right: 60, bottom: 260, left: 60 },
            animated: true,
          }
        );
      } else if (country.lat && country.lng) {
        map.animateToRegion(
          {
            latitude: country.lat,
            longitude: country.lng,
            latitudeDelta: 10,
            longitudeDelta: 10,
          },
          500
        );
      }
    } catch (error) {
      console.error('Error moving map to country:', error);
    }
  };

  // 지역으로 지도 이동
  const moveMapToAdminArea = async (adminArea: LocationOption) => {
    try {
      const map = mapRef.current;
      if (!map) return;

      if (adminArea.lat && adminArea.lng) {
        map.animateToRegion(
          {
            latitude: adminArea.lat,
            longitude: adminArea.lng,
            latitudeDelta: 1,
            longitudeDelta: 1,
          },
          500
        );
      }
    } catch (error) {
      console.error('Error moving map to admin area:', error);
    }
  };

  // 대륙별 국가 목록 가져오기
  const loadCountriesForContinent = async (continent: ContinentFilter) => {
    if (continent === 'All') {
      setAvailableCountries([]);
      setAvailableAdminAreas([]);
      setAvailableLocalities([]);
      return;
    }

    setIsLoadingLocations(true);

    try {
      const continentMap: Record<ContinentFilter, string> = {
        All: '',
        Asia: 'Asia',
        Africa: 'Africa',
        'North America': 'North America',
        'South America': 'South America',
        Europe: 'Europe',
        Australia: 'Oceania',
        Antarctica: 'Antarctica',
      };

      const restCountriesResponse = await fetch(
        `https://restcountries.com/v3.1/region/${continentMap[continent]}`
      );

      if (!restCountriesResponse.ok) throw new Error('Failed to fetch countries');

      const restCountriesData = await restCountriesResponse.json();

      const countryOptions: LocationOption[] = restCountriesData
        .map((country: any) => {
          const koreanName =
            country.translations?.kor?.common ||
            country.name?.nativeName?.kor?.common ||
            country.name?.common ||
            '';

          return {
            label: koreanName,
            value: country.cca2 || '',
            lat: country.latlng?.[0],
            lng: country.latlng?.[1],
          };
        })
        .filter((opt: LocationOption) => opt.label && opt.value);

      // GeoNames bbox 가져오기
      const geoNamesCodeMap: Record<ContinentFilter, string> = {
        All: '',
        Asia: 'AS',
        Africa: 'AF',
        'North America': 'NA',
        'South America': 'SA',
        Europe: 'EU',
        Australia: 'OC',
        Antarctica: 'AN',
      };

      try {
        const geoNamesResponse = await fetch(
          `https://secure.geonames.org/countryInfoJSON?continentCode=${geoNamesCodeMap[continent]}&username=${GEONAMES_USER}`
        );

        if (geoNamesResponse.ok) {
          const geoNamesData = await geoNamesResponse.json();

          if (geoNamesData.geonames) {
            const geoNamesMap = new Map<string, any>();
            geoNamesData.geonames.forEach((c: any) => {
              if (c.geonameId && c.countryCode) geoNamesMap.set(c.countryCode, c);
            });

            countryOptions.forEach((opt) => {
              const geo = geoNamesMap.get(opt.value);

              if (geo) {
                opt.geonameId = geo.geonameId;

                if (geo.bbox) {
                  if (typeof geo.bbox === 'string') {
                    const p = geo.bbox.split(',');
                    if (p.length === 4) {
                      opt.bbox = {
                        north: parseFloat(p[0]),
                        south: parseFloat(p[1]),
                        east: parseFloat(p[2]),
                        west: parseFloat(p[3]),
                      };
                    }
                  } else if (typeof geo.bbox === 'object') {
                    opt.bbox = {
                      north: geo.bbox.north,
                      south: geo.bbox.south,
                      east: geo.bbox.east,
                      west: geo.bbox.west,
                    };
                  }
                } else if (opt.lat && opt.lng) {
                  opt.bbox = {
                    north: opt.lat + 5,
                    south: opt.lat - 5,
                    east: opt.lng + 5,
                    west: opt.lng - 5,
                  };
                }
              } else if (opt.lat && opt.lng) {
                opt.bbox = {
                  north: opt.lat + 5,
                  south: opt.lat - 5,
                  east: opt.lng + 5,
                  west: opt.lng - 5,
                };
              }
            });
          }
        }
      } catch (e) {
        console.log('GeoNames API error (countryInfo):', e);
      }

      const sortedCountries = countryOptions.sort((a, b) => a.label.localeCompare(b.label));
      setAvailableCountries(sortedCountries);

      // 패널 열림 보장
      if (sortedCountries.length > 0) {
        setTimeout(() => setIsSelectPanelExpanded(true), 0);
      }
    } catch (error) {
      console.error('Error loading countries:', error);
      setAvailableCountries([]);
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // 국가 선택 시 지역 목록 가져오기
  const loadAdminAreasForCountry = async (country: LocationOption) => {
    if (!country.geonameId) {
      try {
        const countryInfoResponse = await fetch(
          `https://secure.geonames.org/countryInfoJSON?country=${country.value}&username=${GEONAMES_USER}`
        );
        if (countryInfoResponse.ok) {
          const data = await countryInfoResponse.json();
          if (data.geonames && data.geonames.length > 0) {
            const info = data.geonames[0];
            country.geonameId = info.geonameId;

            if (info.bbox) {
              if (typeof info.bbox === 'string') {
                const p = info.bbox.split(',');
                if (p.length === 4) {
                  country.bbox = {
                    north: parseFloat(p[0]),
                    south: parseFloat(p[1]),
                    east: parseFloat(p[2]),
                    west: parseFloat(p[3]),
                  };
                }
              } else if (typeof info.bbox === 'object') {
                country.bbox = {
                  north: info.bbox.north,
                  south: info.bbox.south,
                  east: info.bbox.east,
                  west: info.bbox.west,
                };
              }
            }
          }
        }
      } catch (e) {
        console.log('GeoNames countryInfo error:', e);
      }
    }

    if (!country.geonameId) {
      console.warn('geonameId not found for country:', country.value);
      setAvailableAdminAreas([]);
      return;
    }

    setIsLoadingLocations(true);
    try {
      const childrenResponse = await fetch(
        `https://secure.geonames.org/childrenJSON?geonameId=${country.geonameId}&username=${GEONAMES_USER}`
      );

      if (!childrenResponse.ok) throw new Error('Failed to fetch admin areas');

      const childrenData = await childrenResponse.json();

      if (childrenData.geonames) {
        const adminAreaOptions: LocationOption[] = childrenData.geonames
          .filter((item: any) => item.fcl === 'A' && String(item.fcode || '').startsWith('ADM1'))
          .map((item: any) => {
            let koreanName = '';

            if (item.alternateNames && Array.isArray(item.alternateNames)) {
              for (const altName of item.alternateNames) {
                if (typeof altName === 'string') {
                  if (/[가-힣]/.test(altName)) {
                    koreanName = altName;
                    break;
                  }
                } else if (typeof altName === 'object' && altName !== null) {
                  if (altName.lang === 'ko' || altName.lang === 'ko_KR') {
                    koreanName = altName.name || '';
                    break;
                  }
                  if (altName.name && /[가-힣]/.test(altName.name)) {
                    koreanName = altName.name;
                    break;
                  }
                }
              }
            }

            const label = koreanName || item.name || '';

            return {
              label,
              value: label, // ✅ label을 value로 통일 (필터 안정)
              lat: item.lat,
              lng: item.lng,
              geonameId: item.geonameId,
            };
          })
          .filter((opt: LocationOption) => opt.label && opt.lat && opt.lng);

        setAvailableAdminAreas(adminAreaOptions.sort((a, b) => a.label.localeCompare(b.label)));
      } else {
        setAvailableAdminAreas([]);
      }
    } catch (error) {
      console.error('Error loading admin areas:', error);
      setAvailableAdminAreas([]);
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // 지역 선택 시 도시 목록 가져오기
  const loadLocalitiesForAdminArea = async (adminArea: LocationOption) => {
    if (!adminArea.geonameId) {
      console.warn('geonameId not found for admin area:', adminArea.value);
      setAvailableLocalities([]);
      return;
    }

    setIsLoadingLocations(true);
    try {
      const childrenResponse = await fetch(
        `https://secure.geonames.org/childrenJSON?geonameId=${adminArea.geonameId}&username=${GEONAMES_USER}`
      );

      if (!childrenResponse.ok) throw new Error(`Failed to fetch localities: ${childrenResponse.status}`);

      const childrenData = await childrenResponse.json();

      if (childrenData?.status) {
        console.log('GeoNames status (localities):', childrenData.status);
      }

      const list = childrenData?.geonames ?? [];

      const localityOptions: LocationOption[] = list
        .filter((item: any) => {
          const isPopulatedPlace =
            item?.fcl === 'P' && item?.name && item?.lat != null && item?.lng != null;

          const isAdminLevel2 =
            item?.fcl === 'A' &&
            String(item?.fcode || '').startsWith('ADM2') &&
            item?.name &&
            item?.lat != null &&
            item?.lng != null;

          return isPopulatedPlace || isAdminLevel2;
        })
        .map((item: any) => {
          const lat = item?.lat != null ? parseFloat(String(item.lat)) : undefined;
          const lng = item?.lng != null ? parseFloat(String(item.lng)) : undefined;

          let koreanName = '';

          if (item.alternateNames && Array.isArray(item.alternateNames)) {
            for (const altName of item.alternateNames) {
              if (typeof altName === 'string') {
                if (/[가-힣]/.test(altName)) {
                  koreanName = altName;
                  break;
                }
              } else if (typeof altName === 'object' && altName !== null) {
                if (altName.lang === 'ko' || altName.lang === 'ko_KR') {
                  koreanName = altName.name || '';
                  break;
                }
                if (altName.name && /[가-힣]/.test(altName.name)) {
                  koreanName = altName.name;
                  break;
                }
              }
            }
          }

          const label = koreanName || item?.name || '';

          return {
            label,
            value: label, // ✅ label을 value로 통일 (필터 안정)
            lat,
            lng,
            geonameId: item?.geonameId,
          } as LocationOption;
        })
        .filter((opt: LocationOption) => !!opt.label && opt.lat != null && opt.lng != null);

      setAvailableLocalities(localityOptions.sort((a, b) => a.label.localeCompare(b.label)));
    } catch (error) {
      console.error('Error loading localities:', error);
      setAvailableLocalities([]);
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // 대륙 변경 시 국가 목록 로드 및 패널 자동 열기
  useEffect(() => {
    if (selectedContinent !== 'All') {
      setIsSelectPanelExpanded(true);
      loadCountriesForContinent(selectedContinent);
    } else {
      setIsSelectPanelExpanded(false);
      setAvailableCountries([]);
      setAvailableAdminAreas([]);
      setAvailableLocalities([]);
    }
  }, [selectedContinent]);

  // 국가 선택 시 지역 목록 로드
  useEffect(() => {
    if (selectedCountry) {
      loadAdminAreasForCountry(selectedCountry);
    } else {
      setAvailableAdminAreas([]);
      setAvailableLocalities([]);
    }
  }, [selectedCountry]);

  // 지역 선택 시 도시 목록 로드
  useEffect(() => {
    if (selectedAdminArea) {
      loadLocalitiesForAdminArea(selectedAdminArea);
    } else {
      setAvailableLocalities([]);
    }
  }, [selectedAdminArea]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {filteredPlaces.map((place) => (
          <Marker
            key={place.id}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            onPress={() => handleMarkerPress(place)}
            tracksViewChanges={false}
          >
            <View style={styles.markerContainer}>
              <View style={styles.markerDot} />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* 대륙 탭 + 선택 패널 */}
      <View style={styles.topOverlay}>
        <ContinentTabs
          continents={continents}
          selectedContinent={selectedContinent}
          onSelect={(c) => {
            setSelectedContinent(c);
            setSelectedPlace(null);

            setSelectedCountry(null);
            setSelectedAdminArea(null);
            setSelectedLocality(null);

            if (c !== 'All') setIsSelectPanelExpanded(true);
            else setIsSelectPanelExpanded(false);
          }}
        />

        {selectedContinent !== 'All' && (
          <View style={styles.selectPanel}>
            <TouchableOpacity
              style={styles.selectPanelHeader}
              onPress={() => setIsSelectPanelExpanded((prev) => !prev)}
              activeOpacity={0.7}
            >
              <Text style={styles.selectPanelHeaderText}>위치 선택</Text>
              <View
                style={[
                  styles.selectPanelToggle,
                  isSelectPanelExpanded && styles.selectPanelToggleRotated,
                ]}
              >
                <ChevronDownIcon size={16} color={colors.textLight} />
              </View>
            </TouchableOpacity>

            {isSelectPanelExpanded && (
              <View style={styles.selectRow}>
                {/* ✅ Country: 항상 보이게 (로딩/비어있으면 disabled) */}
                <SelectField
                  label="Country"
                  value={selectedCountry?.label || null} // ✅ label 표시
                  placeholder={isLoadingLocations ? '로딩 중...' : 'Select country'}
                  options={availableCountries}
                  transparent={true}
                  disabled={isLoadingLocations || availableCountries.length === 0}
                  onSelect={async (_, option) => {
                    if (option) {
                      setSelectedCountry(option);
                      setSelectedAdminArea(null);
                      setSelectedLocality(null);
                      await moveMapToCountry(option);
                    }
                  }}
                />

                {/* Region과 City는 일단 숨김 처리 */}
                {/* 
                <SelectField
                  label="Region"
                  value={selectedAdminArea?.label || null}
                  placeholder={
                    !selectedCountry
                      ? 'Select country first'
                      : isLoadingLocations
                      ? '로딩 중...'
                      : 'Select region'
                  }
                  options={availableAdminAreas}
                  transparent={true}
                  disabled={
                    !selectedCountry || isLoadingLocations || availableAdminAreas.length === 0
                  }
                  onSelect={async (_, option) => {
                    if (option) {
                      setSelectedAdminArea(option);
                      setSelectedLocality(null);
                      await moveMapToAdminArea(option);
                    }
                  }}
                />

                <SelectField
                  label="City"
                  value={selectedLocality?.label || null}
                  placeholder={
                    !selectedAdminArea
                      ? 'Select region first'
                      : isLoadingLocations
                      ? '로딩 중...'
                      : 'Select city'
                  }
                  options={availableLocalities}
                  transparent={true}
                  disabled={
                    !selectedAdminArea || isLoadingLocations || availableLocalities.length === 0
                  }
                  onSelect={(_, option) => {
                    if (option) setSelectedLocality(option);
                  }}
                />
                */}
              </View>
            )}
          </View>
        )}
      </View>

      {/* Bottom Sheet */}
      {selectedPlace && (
        <View style={styles.bottomSheetContainer}>
          <PlaceBottomSheet
            place={selectedPlace}
            onPress={handleBottomSheetPress}
            onLayout={setBottomSheetHeight}
            onHeightChange={setBottomSheetHeight}
          />
        </View>
      )}

      {/* My Location Button */}
      <View style={[styles.myLocationContainer, selectedPlace && { bottom: bottomSheetHeight + 20 }]}>
        <TouchableOpacity style={styles.myLocationButton} onPress={handleMyLocation}>
          <MyLocationIcon size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Floating Action Buttons */}
      <View style={[styles.fabContainer, selectedPlace && { bottom: bottomSheetHeight + 20 }]}>
        <TouchableOpacity
          style={[styles.fab, styles.fabSecondary, styles.fabWithMargin]}
          onPress={() => navigation.navigate('PlaceList')}
        >
          <ListIcon size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.fab} onPress={handleAddPlace}>
          <PlusIcon size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Add/Edit Place Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => {
          setShowAddModal(false);
          setEditingPlace(null);
        }}
      >
        <AddPlaceScreen
          place={editingPlace}
          onSave={handlePlaceSaved}
          onCancel={() => {
            setShowAddModal(false);
            setEditingPlace(null);
          }}
        />
      </Modal>
    </View>
  );
};
