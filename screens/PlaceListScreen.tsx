import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Place } from '../types';
import { loadPlaces, deletePlace } from '../utils/storage';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { ContinentFilter } from '../types';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import { SeparatedIcon } from '../components/SeparatedIcon';
import { LockIcon } from '../components/LockIcon';
import { ContinentTabs } from '../components/ContinentTabs';
import { WaterDropIcon } from '../components/WaterDropIcon';
import { MapIcon } from '../components/MapIcon';
import { PlusIcon } from '../components/PlusIcon';
import { AddPlaceScreen } from './AddPlaceScreen';
import { styles } from './PlaceListScreen.styles';

type PlaceListScreenProps = StackScreenProps<RootStackParamList, 'PlaceList'>;

export const PlaceListScreen: React.FC<PlaceListScreenProps> = ({
  navigation,
}) => {
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedContinent, setSelectedContinent] =
    useState<ContinentFilter>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  const continents: ContinentFilter[] = [
    'All',
    'Asia',
    'Africa',
    'North America',
    'South America',
    'Antarctica',
    'Europe',
    'Australia',
  ];

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadPlacesData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadPlacesData = async () => {
    const loadedPlaces = await loadPlaces();
    setPlaces(loadedPlaces);
  };

  const handleAddPlace = () => {
    setShowAddModal(true);
  };

  const handlePlaceSaved = (place: Place) => {
    loadPlacesData();
    setShowAddModal(false);
  };

  const filteredPlaces = places.filter((place) => {
    if (selectedContinent === 'All') return true;
    return place.continent === selectedContinent;
  });


  const renderPlaceItem = ({ item }: { item: Place }) => {
    const getCategoryText = () => {
      return item.placeType || 'Public Restroom';
    };

    return (
      <TouchableOpacity
        style={styles.placeCard}
        onPress={() => navigation.navigate('PlaceDetail', { place: item })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryText}>{getCategoryText()}</Text>
          </View>
        </View>
        <Text style={styles.placeName}>{item.name}</Text>
        <View style={styles.cardTags}>
          <View style={styles.infoTag}>
            <WaterDropIcon size={16} color={colors.waterDrop} />
            <Text style={styles.levelText}>Level {item.cleanlinessLevel}</Text>
          </View>
          <View style={styles.infoTag}>
            <SeparatedIcon size={14} color={colors.textLight} />
            <Text style={styles.tagText}>{item.genderSeparation}</Text>
          </View>
          {item.accessCode === 'Code Required' && (
            <View style={[styles.infoTag, styles.codeRequiredTag]}>
              <LockIcon size={12} color={colors.textLight} />
              <Text style={styles.tagText}>Code Required</Text>
            </View>
          )}
          {item.atmosphereTags && item.atmosphereTags.map((tag, index) => (
            <View key={index} style={styles.infoTag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* 지역 필터 탭 */}
      <View style={styles.tabsWrapper}>
        <ContinentTabs
          continents={continents}
          selectedContinent={selectedContinent}
          onSelect={setSelectedContinent}
        />
      </View>

      {/* 리스트 */}
      <FlatList
        data={filteredPlaces}
        renderItem={renderPlaceItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>저장된 장소가 없습니다</Text>
            <Text style={styles.emptySubtext}>
              지도에서 + 버튼을 눌러 장소를 추가하세요
            </Text>
          </View>
        }
      />

      {/* Floating Action Buttons */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={[styles.fab, styles.fabSecondary]}
          onPress={() => navigation.navigate('Map')}
        >
          <MapIcon size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.fab} onPress={handleAddPlace}>
          <PlusIcon size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Add Place Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <AddPlaceScreen
          place={null}
          onSave={handlePlaceSaved}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </SafeAreaView>
  );
};

