import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
} from 'react-native';
import * as Location from 'expo-location';
import Constants from 'expo-constants';
import {
  Place,
  Continent,
  CleanlinessLevel,
  GenderSeparation,
  AccessCode,
  AtmosphereTag,
  PlaceType,
} from '../types';
import { addPlace, updatePlace } from '../utils/storage';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { LocationIcon } from '../components/LocationIcon';
import { SeparatedIcon } from '../components/SeparatedIcon';
import { LockIcon } from '../components/LockIcon';
import { MyLocationIcon } from '../components/MyLocationIcon';
import { WebView } from 'react-native-webview';
import { styles } from './AddPlaceScreen.styles';


interface AddPlaceScreenProps {
  place?: Place | null;
  onSave: (place: Place) => void;
  onCancel: () => void;
}

const DAUM_POSTCODE_HTML = `
  <!doctype html>
  <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <style>
        html, body { height: 100%; margin: 0; padding: 0; }
        #wrap { width: 100%; height: 100%; }
      </style>
      <script src="https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js"></script>
    </head>
    <body>
      <div id="wrap"></div>
      <script>
        new daum.Postcode({
          oncomplete: function(data) {
            var road = data.roadAddress || '';
            var jibun = data.jibunAddress || '';
            var zonecode = data.zonecode || '';
            var building = data.buildingName || '';
            var address = road || jibun || '';
            var payload = {
              address: address,
              roadAddress: road,
              jibunAddress: jibun,
              zonecode: zonecode,
              buildingName: building
            };
            window.ReactNativeWebView.postMessage(JSON.stringify(payload));
          }
        }).embed(document.getElementById('wrap'));
      </script>
    </body>
  </html>
  `;



export const AddPlaceScreen: React.FC<AddPlaceScreenProps> = ({
  place,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(place?.name || '');
  const [placeType, setPlaceType] = useState<PlaceType>(
    place?.placeType || 'Public Restroom'
  );
  const [cleanlinessLevel, setCleanlinessLevel] = useState<CleanlinessLevel>(
    place?.cleanlinessLevel || 3
  );
  const [genderSeparation, setGenderSeparation] = useState<GenderSeparation>(
    place?.genderSeparation || 'Separated'
  );
  const [accessCode, setAccessCode] = useState<AccessCode>(
    place?.accessCode || 'Free Access'
  );
  const [atmosphereTags, setAtmosphereTags] = useState<AtmosphereTag[]>(
    place?.atmosphereTags || []
  );
  const [notes, setNotes] = useState(place?.notes || '');
  const [latitude, setLatitude] = useState(place?.latitude || 0);
  const [longitude, setLongitude] = useState(place?.longitude || 0);
  const [locationInput, setLocationInput] = useState(place ? (place.addressLabel || '') : '');
  const [country, setCountry] = useState(place?.country || '');
  const [adminArea, setAdminArea] = useState(place?.adminArea || '');
  const [locality, setLocality] = useState(place?.locality || '');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Array<{ address: string; latitude: number; longitude: number }>>([]);
  const [hasSearched, setHasSearched] = useState(false); // 검색이 완료되었는지 추적
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);



  const [daumOpen, setDaumOpen] = useState(false);

  


  // Google Places API 키 가져오기
  const getGooglePlacesApiKey = () => {
    if (Platform.OS === 'ios') {
      return Constants.expoConfig?.extra?.GOOGLE_PLACES_KEY_IOS || '';
    } else {
      return Constants.expoConfig?.extra?.GOOGLE_PLACES_KEY_ANDROID || '';
    }
  };

  const cleanlinessLevels: CleanlinessLevel[] = [1, 2, 3, 4, 5];
  const placeTypes: PlaceType[] = [
    'Public Restroom',
    'Cafe',
    'Restaurant',
    'Shopping Mall',
    'Tourist Spot',
    'Metro Station',
    'Park',
    'Hotel',
    'Etc',
  ];
  const atmosphereOptions: AtmosphereTag[] = [
    'Clean',
    'Modern',
    'Old',
    'Narrow',
    'Bright',
    'Spacious',
    'Cozy',
    'Quiet',
  ];

  useEffect(() => {
    if (!place) {
      // 새로 등록할 때는 현재 위치만 가져오고 주소는 입력하지 않음
      getCurrentLocationWithoutAddress();
    } else {
      setLatitude(place.latitude);
      setLongitude(place.longitude);
      if (!place.addressLabel) {
        reverseGeocode(place.latitude, place.longitude);
      }
    }

    // cleanup: 컴포넌트 언마운트 시 타이머 정리
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const searchAddress = async (query: string) => {
    if (!query.trim() || query.trim().length < 2) {
      setSearchResults([]);
      setHasSearched(false);
      setIsSearching(false);
      return;
    }
    
    setIsSearching(true);
    setHasSearched(false); // 검색 시작 시 플래그 리셋
    try {
      const apiKey = getGooglePlacesApiKey();
      if (!apiKey) {
        console.warn('Google Places API key not found, falling back to geocodeAsync');
        // API 키가 없으면 기존 방식 사용
        const results = await Location.geocodeAsync(query);
        if (results && results.length > 0) {
          const formattedResults = results.slice(0, 5).map((result) => ({
            address: query,
            latitude: result.latitude,
            longitude: result.longitude,
          }));
          console.log('API 키 없음 - 검색 결과:', formattedResults);
          setSearchResults(formattedResults);
          setHasSearched(true);
        } else {
          setSearchResults([]);
          setHasSearched(true);
        }
        setIsSearching(false);
        return;
      }

      // Google Places Autocomplete API 호출
      const encodedQuery = encodeURIComponent(query);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodedQuery}&key=${apiKey}&language=ko`

      );

      if (!response.ok) {
        throw new Error(`Google Places API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('Autocomplete raw:', data.status, data.error_message, data);
      console.log('Google Places API 응답:', data.status, 'predictions:', data.predictions?.length);
      
      // predictions가 있으면 status와 관계없이 표시
      if (data.predictions && data.predictions.length > 0) {
        // Place Details를 가져와서 좌표 정보 얻기
        const placeDetailsPromises = data.predictions.slice(0, 5).map(async (prediction: any) => {
          try {
            const detailsResponse = await fetch(
              `https://maps.googleapis.com/maps/api/place/details/json?place_id=${prediction.place_id}&key=${apiKey}&language=ko&fields=geometry,formatted_address,name`
            );
            
            if (detailsResponse.ok) {
              const detailsData = await detailsResponse.json();
              if (detailsData.result && detailsData.result.geometry) {
                // Google Places의 description이 더 완전한 주소 정보를 제공
                const address = prediction.description || 
                               detailsData.result.formatted_address || 
                               prediction.structured_formatting?.main_text || 
                               '';
                return {
                  address: address,
                  latitude: detailsData.result.geometry.location.lat,
                  longitude: detailsData.result.geometry.location.lng,
                };
              }
            }
          } catch (e) {
            console.error('Error fetching place details:', e);
            // Place Details를 가져오지 못해도 description을 사용하여 결과 반환
            return {
              address: prediction.description || prediction.structured_formatting?.main_text || query,
              latitude: 0, // 좌표는 나중에 geocodeAddress로 가져올 수 있음
              longitude: 0,
            };
          }
          return null;
        });

        const placeDetails = await Promise.all(placeDetailsPromises);
        console.log('Place Details 결과:', placeDetails);
        // null이 아닌 결과와 주소가 있는 결과만 필터링
        const validResults = placeDetails.filter((result): result is { address: string; latitude: number; longitude: number } => 
          result !== null && result.address && result.address.trim() !== ''
        );
        console.log('Valid Results:', validResults);
        
        // 좌표가 없는 결과는 geocodeAddress로 좌표 가져오기
        const resultsWithCoordinates = await Promise.all(
          validResults.map(async (result) => {
            if (result.latitude === 0 && result.longitude === 0) {
              try {
                const geocodeResults = await Location.geocodeAsync(result.address);
                if (geocodeResults && geocodeResults.length > 0) {
                  return {
                    ...result,
                    latitude: geocodeResults[0].latitude,
                    longitude: geocodeResults[0].longitude,
                  };
                }
              } catch (e) {
                console.error('Error geocoding address:', e);
              }
              // 좌표를 가져오지 못해도 주소는 표시
              return result;
            }
            return result;
          })
        );
        
        // 좌표가 있어도 주소만 있어도 결과에 포함 (좌표가 0이어도 주소가 있으면 표시)
        const finalResults = resultsWithCoordinates.filter(r => r.address && r.address.trim() !== '');
        console.log('Final Results:', finalResults.length, finalResults);
        setSearchResults(finalResults);
        setHasSearched(true); // 검색 완료
      } else {
        // predictions가 없으면 expo-location으로 폴백
        console.log('Google Places API에 predictions가 없음, expo-location으로 폴백');
        try {
          const results = await Location.geocodeAsync(query);
          console.log('폴백 geocodeAsync 결과:', results?.length);
          if (results && results.length > 0) {
            // 역지오코딩으로 주소 가져오기
            const formattedResults = await Promise.all(
              results.slice(0, 5).map(async (result) => {
                try {
                  const reverseResults = await Location.reverseGeocodeAsync({
                    latitude: result.latitude,
                    longitude: result.longitude,
                  });
                  const info = reverseResults?.[0];
                  let address = query;
                  if (info) {
                    const addressParts = [];
                    if (info.street && info.streetNumber) {
                      addressParts.push(`${info.street} ${info.streetNumber}`);
                    } else if (info.street) {
                      addressParts.push(info.street);
                    }
                    if (info.district || info.city || info.name) {
                      addressParts.push(info.district || info.city || info.name);
                    }
                    if (info.region || info.subregion) {
                      addressParts.push(info.region || info.subregion);
                    }
                    if (info.country) {
                      addressParts.push(info.country);
                    }
                    if (addressParts.length > 0) {
                      address = addressParts.join(', ');
                    }
                  }
                  return {
                    address: address,
                    latitude: result.latitude,
                    longitude: result.longitude,
                  };
                } catch (e) {
                  return {
                    address: query,
                    latitude: result.latitude,
                    longitude: result.longitude,
                  };
                }
              })
            );
            console.log('폴백 검색 결과:', formattedResults);
            setSearchResults(formattedResults);
            setHasSearched(true);
          } else {
            // 결과가 없어도 검색어 자체를 결과로 표시 (좌표는 나중에 가져올 수 있음)
            setSearchResults([{
              address: query,
              latitude: 0,
              longitude: 0,
            }]);
            setHasSearched(true);
          }
        } catch (fallbackError) {
          console.error('Fallback geocode error:', fallbackError);
          // 에러가 발생해도 검색어를 결과로 표시
          setSearchResults([{
            address: query,
            latitude: 0,
            longitude: 0,
          }]);
          setHasSearched(true);
        }
      }
    } catch (error) {
      console.error('Google Places API error:', error);
      // 에러 발생 시 기존 방식으로 폴백
      try {
        console.log('expo-location geocodeAsync로 폴백 시도:', query);
        const results = await Location.geocodeAsync(query);
        if (results && results.length > 0) {
          const formattedResults = results.slice(0, 5).map((result) => ({
            address: query,
            latitude: result.latitude,
            longitude: result.longitude,
          }));
          console.log('폴백 검색 결과:', formattedResults);
          setSearchResults(formattedResults);
          setHasSearched(true);
        } else {
          // 결과가 없어도 검색어 자체를 결과로 표시 (좌표는 나중에 가져올 수 있음)
          console.log('폴백 검색 결과 없음, 검색어를 결과로 표시');
          setSearchResults([{
            address: query,
            latitude: 0,
            longitude: 0,
          }]);
          setHasSearched(true);
        }
        } catch (fallbackError) {
          console.error('Fallback geocode error:', fallbackError);
          // 에러가 발생해도 검색어를 결과로 표시
          setSearchResults([{
            address: query,
            latitude: 0,
            longitude: 0,
          }]);
          setHasSearched(true);
        }
    } finally {
      setIsSearching(false);
    }
  };

  const geocodeAddress = async (address: string) => {
    if (!address.trim()) {
      setIsSearching(false);
      return;
    }
    
    setIsSearching(true);
    try {
      console.log('geocodeAddress 호출:', address);
      // 주소 또는 장소명 검색 (예: "서울역", "강남역", "서울시청" 등)
      let results = await Location.geocodeAsync(address);
      console.log('첫 번째 geocodeAsync 결과:', results?.length);
      
      // 첫 번째 시도가 실패하면 "서울" 같은 지역명을 추가해서 재시도
      if (!results || results.length === 0) {
        // 한국어 장소명인 경우 "서울" 또는 "한국" 추가
        if (/[가-힣]/.test(address)) {
          const withSeoul = `서울 ${address}`;
          console.log('서울 추가하여 재시도:', withSeoul);
          results = await Location.geocodeAsync(withSeoul);
          
          if (!results || results.length === 0) {
            const withKorea = `${address} 한국`;
            console.log('한국 추가하여 재시도:', withKorea);
            results = await Location.geocodeAsync(withKorea);
          }
        }
      }
      
      if (results && results.length > 0) {
        const result = results[0];
        console.log('geocodeAddress 성공:', result.latitude, result.longitude);
        setLatitude(result.latitude);
        setLongitude(result.longitude);
        // reverseGeocode를 기다려서 country, adminArea, locality가 제대로 설정되도록 함
        await reverseGeocode(result.latitude, result.longitude);
        // 좌표가 설정되었음을 사용자에게 알림
        console.log('좌표 설정 완료:', result.latitude, result.longitude);
      } else {
        console.log('geocodeAddress 실패: 결과 없음');
        Alert.alert('검색 실패', '주소 또는 장소를 찾을 수 없습니다.\n\n다른 검색어를 입력해주세요.\n예: "서울역", "강남역", "서울시청" 등');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      Alert.alert('오류', '주소 검색에 실패했습니다.');
    } finally {
      setIsSearching(false);
    }
  };

  const geocodeWithGoogle = async (address: string) => {
    const apiKey = getGooglePlacesApiKey();
    if (!address?.trim()) return;
  
    // 키가 없으면 기존 expo-location으로 폴백
    if (!apiKey) {
      await geocodeAddress(address);
      return;
    }
  
    setIsSearching(true);
    try {
      const encoded = encodeURIComponent(address);
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encoded}&key=${apiKey}&language=ko`;
      const res = await fetch(url);
      const data = await res.json();
  
      if (data.status === 'OK' && data.results?.length) {
        const loc = data.results[0].geometry.location;
        setLatitude(loc.lat);
        setLongitude(loc.lng);
        await reverseGeocode(loc.lat, loc.lng);
      } else {
        // 실패 시 expo-location으로 폴백
        await geocodeAddress(address);
      }
    } catch (e) {
      console.error('geocodeWithGoogle error:', e);
      await geocodeAddress(address);
    } finally {
      setIsSearching(false);
    }
  };
  

  const handleSelectSearchResult = async (result: { address: string; latitude: number; longitude: number }) => {
    setLocationInput(result.address);
    
    // 좌표가 없으면 geocodeAddress로 좌표 가져오기
    if (result.latitude === 0 && result.longitude === 0) {
      setSearchResults([]);
      setHasSearched(false);
      await geocodeAddress(result.address);
    } else {
      setLatitude(result.latitude);
      setLongitude(result.longitude);
      setSearchResults([]); // 검색 결과 리스트 닫기
      setHasSearched(false); // 검색 완료 플래그 리셋
      await reverseGeocode(result.latitude, result.longitude);
    }
  };

  const handleLocationInputChange = (text: string) => {
    setLocationInput(text);
    setHasSearched(false); // 입력이 변경되면 검색 완료 플래그 리셋
    
    // 이전 타이머 취소
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // 2글자 이상 입력 시 검색 결과 표시 (debounce)
    if (text.trim().length >= 2) {
      searchTimeoutRef.current = setTimeout(() => {
        searchAddress(text.trim());
      }, 300); // Google Places API는 더 빠르므로 debounce 시간 단축
    } else {
      setSearchResults([]);
      setHasSearched(false);
    }
  };

  const handleSearchPress = () => {
    if (locationInput.trim()) {
      geocodeAddress(locationInput.trim());
    } else {
      Alert.alert('입력 필요', '주소를 입력해주세요.');
    }
  };

  const reverseGeocode = async (lat: number, lon: number) => {
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lon,
      });
      const info = results?.[0];
      if (!info) {
        console.warn('reverseGeocode: No results found');
        return;
      }

      const resolvedCountry = info.country || info.isoCountryCode || '';
      const resolvedAdminArea = info.region || info.subregion || '';
      const resolvedLocality = info.district || info.city || info.name || '';
      const street = info.street || '';
      const streetNumber = info.streetNumber || '';
      const postalCode = info.postalCode || '';

      console.log('reverseGeocode 결과:', {
        country: resolvedCountry,
        adminArea: resolvedAdminArea,
        locality: resolvedLocality,
        street,
        streetNumber,
      });

      setCountry(resolvedCountry);
      setAdminArea(resolvedAdminArea);
      setLocality(resolvedLocality);

      // 자세한 주소 구성: 도로명 + 번지수, 동, 시/도, 국가
      const labelParts = [];
      if (street && streetNumber) {
        labelParts.push(`${street} ${streetNumber}`);
      } else if (street) {
        labelParts.push(street);
      }
      if (resolvedLocality) {
        labelParts.push(resolvedLocality);
      }
      if (resolvedAdminArea) {
        labelParts.push(resolvedAdminArea);
      }
      if (resolvedCountry) {
        labelParts.push(resolvedCountry);
      }
      
      const fullAddress = labelParts.join(', ');
      setLocationInput(fullAddress);
      console.log('주소 설정 완료:', fullAddress);
    } catch (error) {
      // 역지오코딩 실패는 치명적이지 않으므로 조용히 무시
      console.error('reverseGeocode failed:', error);
    }
  };

  const getCurrentLocationWithoutAddress = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // 권한이 없어도 계속 진행 (사용자가 나중에 현위치 버튼을 클릭할 수 있음)
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);
      // 주소는 입력하지 않음 (사용자가 현위치 버튼을 클릭할 때만 입력)
    } catch (error) {
      console.error('getCurrentLocationWithoutAddress error:', error);
      // 에러가 발생해도 계속 진행
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          '권한 필요',
          '위치 정보를 사용하려면 위치 권한이 필요합니다.'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);
      // 현위치 버튼 클릭 시 주소 입력
      await reverseGeocode(location.coords.latitude, location.coords.longitude);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('오류', '위치를 가져올 수 없습니다.');
    }
  };

  const toggleAtmosphereTag = (tag: AtmosphereTag) => {
    if (atmosphereTags.includes(tag)) {
      setAtmosphereTags(atmosphereTags.filter((t) => t !== tag));
    } else {
      setAtmosphereTags([...atmosphereTags, tag]);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('입력 오류', '장소 이름을 입력해주세요.');
      return;
    }

    if (latitude === 0 || longitude === 0) {
      Alert.alert('입력 오류', '위치 정보가 필요합니다.');
      return;
    }

    const placeData: Place = {
      id: place?.id || Date.now().toString(),
      name: name.trim(),
      latitude,
      longitude,
      continent: place?.continent || 'Asia', // 기본값으로 Asia 사용
      placeType,
      country: country.trim() || undefined,
      adminArea: adminArea.trim() || undefined,
      locality: locality.trim() || undefined,
      addressLabel: locationInput.trim() || undefined,
      cleanlinessLevel,
      genderSeparation,
      accessCode,
      atmosphereTags,
      notes: notes.trim() || undefined,
      createdAt: place?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    if (place) {
      updatePlace(placeData).then(() => {
        onSave(placeData);
      });
    } else {
      addPlace(placeData).then(() => {
        onSave(placeData);
      });
    }
  };

  const renderWaterDrops = (level: CleanlinessLevel) => {
    const drops = [];
    for (let i = 1; i <= 5; i++) {
      const isSelected = i <= level;
      drops.push(
        <TouchableOpacity
          key={i}
          onPress={() => setCleanlinessLevel(i as CleanlinessLevel)}
        >
          <Text style={[styles.waterDrop, isSelected && styles.waterDropSelected]}>
            💧
          </Text>
        </TouchableOpacity>
      );
    }
    return drops;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {place ? 'Edit Place' : 'Add New Place'}
        </Text>
        <TouchableOpacity onPress={onCancel}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Place Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Place Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter place name"
            value={name}
            onChangeText={setName}
          />
        </View>

        {/* Place Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Place Type</Text>
          <View style={styles.tagsContainer}>
            {placeTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.tag,
                  placeType === type && styles.tagPlaceTypeActive,
                ]}
                onPress={() => setPlaceType(type)}
              >
                <Text
                  style={[
                    styles.tagText,
                    placeType === type && styles.tagTextActive,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Location */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Location</Text>
          <View style={styles.locationInputWrapper}>
            <View style={styles.locationInputContainer}>
              <LocationIcon size={20} color={colors.primary} />
              <TextInput
                style={styles.locationInput}
                placeholder="주소/장소를 검색해주세요"
                value={locationInput}
                onChangeText={handleLocationInputChange}
                returnKeyType="search"
                onSubmitEditing={() => {
                  // Enter 키를 눌렀을 때 첫 번째 검색 결과 선택 또는 geocodeAddress 실행
                  if (locationInput.trim()) {
                    if (searchResults.length > 0) {
                      // 검색 결과가 있으면 첫 번째 결과 선택
                      handleSelectSearchResult(searchResults[0]);
                    } else {
                      // 검색 결과가 없으면 geocodeAddress 실행
                      geocodeAddress(locationInput.trim());
                    }
                  }
                }}
              />
              <TouchableOpacity
                style={styles.currentLocationButton}
                onPress={async () => {
                  await getCurrentLocation();
                  setSearchResults([]);
                }}
              >
                <MyLocationIcon size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.koreaAddressButton}
              onPress={() => {
                setLocationInput('');
                setSearchResults([]);
                setHasSearched(false);
                setDaumOpen(true);
              }}
            >
              <Text style={styles.koreaAddressButtonText}>한국 주소검색(도로명/지번)</Text>
            </TouchableOpacity>
            {/* 검색 결과 리스트 */}
            {searchResults.length > 0 && (
              <View style={styles.searchResultsContainer}>
                {isSearching && (
                  <View style={styles.searchResultItem}>
                    <Text style={styles.searchResultText}>검색 중...</Text>
                  </View>
                )}
                {!isSearching && (
                  <View>
                    {searchResults.map((item, index) => (
                      <View key={`${item.latitude}-${item.longitude}-${index}`}>
                        {index > 0 && <View style={styles.searchResultSeparator} />}
                        <TouchableOpacity
                          style={styles.searchResultItem}
                          onPress={() => handleSelectSearchResult(item)}
                        >
                          <LocationIcon size={16} color={colors.textLight} />
                          <Text style={styles.searchResultText}>{item.address}</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
            {!isSearching && hasSearched && locationInput.length >= 2 && searchResults.length === 0 && (
              <View style={styles.searchResultsContainer}>
                <View style={styles.searchResultItem}>
                  <Text style={styles.searchResultText}>검색 결과가 없습니다</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Cleanliness Level */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Cleanliness Level</Text>
          <View style={styles.cleanlinessContainer}>
            <View style={styles.waterDropsRow}>
              <View style={styles.waterDropsContainer}>
                {renderWaterDrops(cleanlinessLevel)}
              </View>
              <Text style={styles.levelText}>{cleanlinessLevel}</Text>
            </View>
          </View>
        </View>

        {/* Gender Separation */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gender Separation</Text>
          <View style={styles.optionsRow}>
            <TouchableOpacity
              style={[
                styles.optionButton,
                genderSeparation === 'Separated' && styles.optionButtonGenderActive,
                genderSeparation !== 'Separated' && styles.optionButtonWithBorder,
              ]}
              onPress={() => setGenderSeparation('Separated')}
            >
              <SeparatedIcon size={16} color={genderSeparation === 'Separated' ? colors.text : colors.textLight} />
              <Text
                style={[
                  styles.optionButtonText,
                  genderSeparation === 'Separated' &&
                    styles.optionButtonTextActive,
                ]}
              >
                Separated
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.optionButton,
                genderSeparation === 'Shared' && styles.optionButtonGenderActive,
                genderSeparation !== 'Shared' && styles.optionButtonWithBorder,
              ]}
              onPress={() => setGenderSeparation('Shared')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  genderSeparation === 'Shared' && styles.optionButtonTextActive,
                ]}
              >
                Shared
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Access Code */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Access Code Required</Text>
          <View style={styles.optionsRow}>
            <TouchableOpacity
              style={[
                styles.optionButton,
                accessCode === 'Free Access' && styles.optionButtonAccessActive,
                accessCode !== 'Free Access' && styles.optionButtonWithBorder,
              ]}
              onPress={() => setAccessCode('Free Access')}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  accessCode === 'Free Access' && styles.optionButtonTextActive,
                ]}
              >
                Free Access
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.optionButton,
                accessCode === 'Code Required' && styles.optionButtonAccessActive,
                accessCode !== 'Code Required' && styles.optionButtonWithBorder,
              ]}
              onPress={() => setAccessCode('Code Required')}
            >
              <LockIcon size={15} color={accessCode === 'Code Required' ? colors.text : colors.textLight} />
              <Text
                style={[
                  styles.optionButtonText,
                  accessCode === 'Code Required' &&
                    styles.optionButtonTextActive,
                ]}
              >
                Code Required
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Interior Atmosphere */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Interior Atmosphere</Text>
          <View style={styles.tagsContainer}>
            {atmosphereOptions.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[
                  styles.tag,
                  atmosphereTags.includes(tag) && styles.tagAtmosphereActive,
                ]}
                onPress={() => toggleAtmosphereTag(tag)}
              >
                <Text
                  style={[
                    styles.tagText,
                    atmosphereTags.includes(tag) && styles.tagTextActive,
                  ]}
                >
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add notes about this restroom..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Place</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={daumOpen}
        animationType="slide"
        onRequestClose={() => setDaumOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View
            style={{
              paddingTop: 50,
              paddingHorizontal: 16,
              paddingBottom: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <Text style={{ ...typography.body, fontWeight: '700', color: colors.text }}>
              한국 주소검색
            </Text>
            <TouchableOpacity onPress={() => setDaumOpen(false)}>
              <Text style={{ fontSize: 22, color: colors.text }}>✕</Text>
            </TouchableOpacity>
          </View>

          <WebView
            originWhitelist={['*']}
            source={{ html: DAUM_POSTCODE_HTML }}
            onMessage={async (event) => {
              try {
                const payload = JSON.parse(event.nativeEvent.data);
                setDaumOpen(false);

                const label =
                  (payload.roadAddress || payload.address || '').trim() +
                  (payload.buildingName ? ` (${payload.buildingName})` : '');

                setLocationInput(label);
                setSearchResults([]);
                setHasSearched(false);

                await geocodeWithGoogle(
                  payload.roadAddress || payload.jibunAddress || payload.address
                );
              } catch (e) {
                console.error('Daum postcode parse error:', e);
                setDaumOpen(false);
              }
            }}
          />
        </View>
      </Modal>

    </View>
  );
};

