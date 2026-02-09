import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { Place } from '../types';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { LocationIconSmall } from './LocationIconSmall';
import { WaterDropIcon } from './WaterDropIcon';
import { ArrowDownIcon } from './ArrowDownIcon';
import { GenderSeparationIcon } from './GenderSeparationIcon';
import { LockIcon } from './LockIcon';
import { styles } from './PlaceBottomSheet.styles';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MIN_HEIGHT = 120;
const MAX_HEIGHT = SCREEN_HEIGHT * 0.7;

interface PlaceBottomSheetProps {
  place: Place;
  onPress: () => void;
  onLayout?: (height: number) => void;
  onHeightChange?: (height: number) => void;
}

export const PlaceBottomSheet: React.FC<PlaceBottomSheetProps> = ({
  place,
  onPress,
  onLayout,
  onHeightChange,
}) => {
  const [currentHeight, setCurrentHeight] = useState(MIN_HEIGHT);
  const startHeight = useRef(MIN_HEIGHT);
  const isDragging = useRef(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // 수직 이동이 수평 이동보다 크면 드래그로 인식
        return Math.abs(gestureState.dy) > Math.abs(gestureState.dx) && Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        startHeight.current = currentHeight;
        isDragging.current = true;
        // 스크롤 비활성화
        scrollViewRef.current?.setNativeProps({ scrollEnabled: false });
      },
      onPanResponderMove: (_, gestureState) => {
        if (isDragging.current) {
          // 위로 드래그하면 높이 감소, 아래로 드래그하면 높이 증가
          const newHeight = Math.max(
            MIN_HEIGHT,
            Math.min(MAX_HEIGHT, startHeight.current - gestureState.dy)
          );
          setCurrentHeight(newHeight);
          if (onHeightChange) {
            onHeightChange(newHeight);
          }
        }
      },
      onPanResponderRelease: () => {
        isDragging.current = false;
        // 스크롤 다시 활성화
        scrollViewRef.current?.setNativeProps({ scrollEnabled: true });
        if (onLayout) {
          onLayout(currentHeight);
        }
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
        scrollViewRef.current?.setNativeProps({ scrollEnabled: true });
      },
    })
  ).current;

  useEffect(() => {
    if (onLayout) {
      onLayout(currentHeight);
    }
  }, [currentHeight, onLayout]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          height: currentHeight,
        },
      ]}
      {...panResponder.panHandlers}
    >
      <View style={styles.handleContainer}>
        <View style={styles.handle} />
      </View>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollContent}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        <TouchableOpacity activeOpacity={1} onPress={onPress}>
          <View style={styles.header}>
            <View style={styles.categoryTag}>
              <LocationIconSmall size={16} color="#FFB8C6" />
              <Text style={styles.categoryText}>{place.placeType || 'Public Restroom'}</Text>
            </View>
            <ArrowDownIcon size={24} color="#9B9B9B" />
          </View>
          <Text style={styles.placeName}>{place.name}</Text>

          {/* Information Tags Row */}
          <View style={styles.infoTagsRow}>
            {/* Cleanliness Level */}
            <View style={styles.levelTag}>
              <WaterDropIcon size={14} color="#4FC3F7" />
              <Text style={styles.levelText}>
                Level {place.cleanlinessLevel}
              </Text>
            </View>

            {/* Gender Separation */}
            <View style={[
              styles.infoButton,
              styles.genderButton,
              place.genderSeparation === 'Separated' && styles.genderButtonActive
            ]}>
              <GenderSeparationIcon size={16} color={colors.textLight} />
              <Text style={[
                styles.infoButtonText,
                place.genderSeparation === 'Separated' && styles.infoButtonTextActive
              ]}>
                {place.genderSeparation}
              </Text>
            </View>

            {/* Access Code */}
            {place.accessCode === 'Code Required' && (
              <View style={[
                styles.infoButton,
                styles.accessButton,
                styles.accessButtonActive
              ]}>
                <LockIcon size={16} color={colors.textLight} />
                <Text style={styles.infoButtonTextActive}>
                  Required
                </Text>
              </View>
            )}

            {/* Interior Atmosphere Tags */}
            {place.atmosphereTags && place.atmosphereTags.map((tag, index) => (
              <View key={index} style={styles.atmosphereTag}>
                <Text style={styles.atmosphereTagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>
      </ScrollView>
    </Animated.View>
  );
};

