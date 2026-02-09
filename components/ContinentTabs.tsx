import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { colors, spacing, typography } from '../constants/theme';
import { ContinentFilter } from '../types';
import { styles } from './ContinentTabs.styles';

interface ContinentTabsProps {
  continents: ContinentFilter[];
  selectedContinent: ContinentFilter;
  onSelect: (continent: ContinentFilter) => void;
}

export const ContinentTabs: React.FC<ContinentTabsProps> = ({
  continents,
  selectedContinent,
  onSelect,
}) => {
  return (
    <View style={styles.shadowContainer}>
      <View style={styles.container}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {continents.map((continent) => {
            const active = selectedContinent === continent;
            return (
              <TouchableOpacity
                key={continent}
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => onSelect(continent)}
              >
                <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>
                  {continent}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
};

