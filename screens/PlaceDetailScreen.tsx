import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Modal,
} from 'react-native';
import { Place } from '../types';
import { deletePlace } from '../utils/storage';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { AddPlaceScreen } from './AddPlaceScreen';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import { EditIcon } from '../components/EditIcon';
import { DeleteIcon } from '../components/DeleteIcon';
import { LocationIconSmall } from '../components/LocationIconSmall';
import { GenderSeparationIcon } from '../components/GenderSeparationIcon';
import { LockIcon } from '../components/LockIcon';
import { WaterDropIcon } from '../components/WaterDropIcon';
import { styles } from './PlaceDetailScreen.styles';

type PlaceDetailScreenProps = StackScreenProps<RootStackParamList, 'PlaceDetail'>;

export const PlaceDetailScreen: React.FC<PlaceDetailScreenProps> = ({
  route,
  navigation,
}) => {
  const { place: initialPlace } = route.params;
  const [place, setPlace] = useState<Place>(initialPlace);
  const [showEditModal, setShowEditModal] = useState(false);

  // route.params가 변경될 때 place 업데이트
  React.useEffect(() => {
    if (route.params?.place) {
      setPlace(route.params.place);
    }
  }, [route.params]);

  const renderWaterDrops = (level: number) => {
    const drops = [];
    const fullDrops = Math.floor(level);
    const hasHalf = level % 1 !== 0;

    for (let i = 0; i < fullDrops; i++) {
      drops.push(
        <Text key={i} style={styles.waterDrop}>
          💧
        </Text>
      );
    }
    if (hasHalf) {
      drops.push(
        <Text key="half" style={styles.waterDropHalf}>
          💧
        </Text>
      );
    }
    for (let i = drops.length; i < 5; i++) {
      drops.push(
        <Text key={`empty-${i}`} style={styles.waterDropEmpty}>
          💧
        </Text>
      );
    }
    return drops;
  };

  const handleDelete = () => {
    Alert.alert('장소 삭제', '이 장소를 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await deletePlace(place.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const handleEdit = () => {
    setShowEditModal(true);
  };

  const handlePlaceUpdated = (updatedPlace: Place) => {
    setPlace(updatedPlace);
    setShowEditModal(false);
  };

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
    Linking.openURL(url).catch((err) =>
      Alert.alert('오류', '지도를 열 수 없습니다.')
    );
  };

  const handleShare = () => {
    // 간단한 공유 기능 (나중에 확장 가능)
    Alert.alert('공유', '공유 기능은 준비 중입니다.');
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.headerIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleEdit}
            >
              <EditIcon size={20} color="#6B6B6B" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleDelete}
            >
              <DeleteIcon size={20} color="#FB2C36" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Place Type Tag */}
          <View style={styles.placeTypeTag}>
            <LocationIconSmall size={16} color="#FFB8C6" />
            <Text style={styles.placeTypeText}>{place.placeType || 'Public Restroom'}</Text>
          </View>

          {/* Place Name */}
          <Text style={styles.placeName}>{place.name}</Text>

          {/* Location */}
          <Text style={styles.location}>
            {place.addressLabel ||
              [place.locality, place.adminArea, place.country]
                .filter(Boolean)
                .join(', ')}
          </Text>

          {/* Restroom Information */}
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Restroom Information</Text>
            </View>
            
            {/* Cleanliness Level */}
            <View style={styles.infoItem}>
              <View style={styles.infoRowFlex}>
                <Text style={styles.infoLabel}>Cleanliness Level</Text>
                <View style={styles.levelRow}>
                  <WaterDropIcon size={14} color="#4FC3F7" />
                  <Text style={styles.levelText}>
                    Level {place.cleanlinessLevel}
                  </Text>
                </View>
              </View>
              <View style={styles.infoDivider} />
            </View>

            {/* Gender Separation */}
            <View style={styles.infoItem}>
              <View style={styles.infoRowFlex}>
                <View style={styles.infoLabelRow}>
                  <GenderSeparationIcon size={20} color={colors.textLight} />
                  <Text style={styles.infoLabel}>Gender Separation</Text>
                </View>
                <View style={[
                  styles.infoButton,
                  styles.genderButton,
                  place.genderSeparation === 'Separated' && styles.genderButtonActive
                ]}>
                  <Text style={[
                    styles.infoButtonText,
                    place.genderSeparation === 'Separated' && styles.infoButtonTextActive
                  ]}>
                    {place.genderSeparation}
                  </Text>
                </View>
              </View>
              <View style={styles.infoDivider} />
            </View>

            {/* Access Code */}
            <View style={styles.infoItem}>
              <View style={styles.infoRowFlex}>
                <View style={styles.infoLabelRow}>
                  <LockIcon size={20} color={colors.textLight} />
                  <Text style={styles.infoLabel}>Access Code</Text>
                </View>
                <View style={[
                  styles.infoButton,
                  styles.accessButton,
                  place.accessCode === 'Code Required' && styles.accessButtonActive
                ]}>
                  <Text style={[
                    styles.infoButtonText,
                    place.accessCode === 'Code Required' && styles.infoButtonTextActive
                  ]}>
                    {place.accessCode === 'Code Required' ? 'Required' : 'Free Access'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Interior Atmosphere */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interior Atmosphere</Text>
            <View style={styles.tagsContainer}>
              {place.atmosphereTags.map((tag, index) => (
                <View key={index} style={styles.atmosphereTag}>
                  <Text style={styles.atmosphereTagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            {place.notes && (
              <Text style={styles.notesText}>{place.notes}</Text>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Edit Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEditModal(false)}
      >
        <AddPlaceScreen
          place={place}
          onSave={handlePlaceUpdated}
          onCancel={() => setShowEditModal(false)}
        />
      </Modal>
    </>
  );
};

