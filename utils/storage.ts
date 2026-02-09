import AsyncStorage from '@react-native-async-storage/async-storage';
import { Continent, Place } from '../types';

const STORAGE_KEY = '@daeddong_places';

export const savePlaces = async (places: Place[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(places);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving places:', e);
    throw e;
  }
};

export const loadPlaces = async (): Promise<Place[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    const raw: any[] = jsonValue != null ? JSON.parse(jsonValue) : [];

    const migrated: Place[] = raw.map((p: any) => {
      const legacyRegion: string | undefined = p?.region;

      const legacyToContinent = (value?: string): Continent => {
        if (!value) return 'Asia';
        switch (value) {
          case 'Korea':
          case 'Asia':
            return 'Asia';
          case 'Europe':
            return 'Europe';
          case 'Africa':
            return 'Africa';
          case 'North America':
            return 'North America';
          case 'South America':
            return 'South America';
          case 'Antarctica':
            return 'Antarctica';
          case 'Australia':
            return 'Australia';
          default:
            return 'Asia';
        }
      };

      const continent: Continent = p?.continent
        ? legacyToContinent(p.continent)
        : legacyToContinent(legacyRegion);

      return {
        ...p,
        continent,
        region: legacyRegion, // legacy 보존(옵션)
      } as Place;
    });

    // 한번이라도 마이그레이션이 필요했으면 저장해서 다음 로드부터는 정규화된 데이터 사용
    const needsSave = migrated.some((p, i) => {
      const original = raw[i];
      return original?.continent !== p.continent;
    });
    if (needsSave) {
      await savePlaces(migrated);
    }

    return migrated;
  } catch (e) {
    console.error('Error loading places:', e);
    return [];
  }
};

export const addPlace = async (place: Place): Promise<void> => {
  const places = await loadPlaces();
  places.push(place);
  await savePlaces(places);
};

export const updatePlace = async (updatedPlace: Place): Promise<void> => {
  const places = await loadPlaces();
  const index = places.findIndex((p) => p.id === updatedPlace.id);
  if (index !== -1) {
    places[index] = updatedPlace;
    await savePlaces(places);
  }
};

export const deletePlace = async (placeId: string): Promise<void> => {
  const places = await loadPlaces();
  const filtered = places.filter((p) => p.id !== placeId);
  await savePlaces(filtered);
};

