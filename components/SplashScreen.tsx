import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { LocationIconSmall } from './LocationIconSmall';
import { styles } from './SplashScreen.styles';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dotAnim1 = useRef(new Animated.Value(0)).current;
  const dotAnim2 = useRef(new Animated.Value(0)).current;
  const dotAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 페이드 인 애니메이션
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // 펄스 애니메이션 (점선 원)
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 로딩 점 애니메이션
    const createDotAnimation = (anim: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      );
    };

    createDotAnimation(dotAnim1, 0).start();
    createDotAnimation(dotAnim2, 200).start();
    createDotAnimation(dotAnim3, 400).start();

    // 2초 후 메인 화면으로 전환
    const timer = setTimeout(() => {
      onFinish();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const dotOpacity1 = dotAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });
  const dotOpacity2 = dotAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });
  const dotOpacity3 = dotAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <LinearGradient
      colors={['#FFF9E6', '#E8F4FD']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.iconContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* 점선 원 */}
        <Animated.View
          style={[
            styles.dashedCircle,
            {
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <Svg width={180} height={180} viewBox="0 0 180 180">
            <Circle
              cx="90"
              cy="90"
              r="85"
              fill="none"
              stroke="#FFB8C6"
              strokeWidth="2"
              strokeDasharray="8 4"
              opacity={0.5}
            />
          </Svg>
        </Animated.View>

        {/* 똥 이모지 */}
        <View style={styles.poopContainer}>
          <Svg width={120} height={120} viewBox="0 0 100 100">
            <G>
              {/* 똥 몸체 */}
              <Path
                d="M50 20 C30 20, 20 30, 20 50 C20 60, 25 70, 35 75 C35 80, 40 85, 50 85 C60 85, 65 80, 65 75 C75 70, 80 60, 80 50 C80 30, 70 20, 50 20 Z"
                fill="#D4A574"
                stroke="#C49663"
                strokeWidth="2"
              />
              {/* 눈 */}
              <Circle cx="40" cy="45" r="3" fill="#333333" />
              <Circle cx="60" cy="45" r="3" fill="#333333" />
              {/* 미소 */}
              <Path
                d="M45 55 Q50 60, 55 55"
                stroke="#333333"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              {/* 볼 홍조 */}
              <Circle cx="35" cy="50" r="6" fill="#FFB8C6" opacity={0.6} />
              <Circle cx="65" cy="50" r="6" fill="#FFB8C6" opacity={0.6} />
            </G>
          </Svg>
          
          {/* 위치 핀 아이콘 */}
          <View style={styles.pinContainer}>
            <LocationIconSmall size={32} color="#FFB8C6" />
          </View>
        </View>
      </Animated.View>

      <Animated.View style={[styles.textContainer, { opacity: fadeAnim }]}>
        <Text style={styles.title}>대똥여지도</Text>
        <Text style={styles.subtitle}>Your personal place guide</Text>
      </Animated.View>

      {/* 로딩 점 */}
      <Animated.View style={[styles.loadingContainer, { opacity: fadeAnim }]}>
        <Animated.View style={[styles.dot, { opacity: dotOpacity1 }]} />
        <Animated.View style={[styles.dot, { opacity: dotOpacity2 }]} />
        <Animated.View style={[styles.dot, { opacity: dotOpacity3 }]} />
      </Animated.View>
    </LinearGradient>
  );
};
