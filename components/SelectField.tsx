import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
} from 'react-native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { ChevronDownIcon } from './ChevronDownIcon';
import { LocationOption } from '../types';
import { styles } from './SelectField.styles';

interface SelectFieldProps {
  label: string;
  value?: string | null;
  placeholder?: string;
  options: LocationOption[] | string[];
  disabled?: boolean;
  onSelect: (value: string, option?: LocationOption) => void;
  transparent?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  value,
  placeholder = 'Select',
  options,
  disabled,
  onSelect,
  transparent = false,
}) => {
  const [visible, setVisible] = useState(false);

  const displayValue = value?.trim() ? value : '';
  const canOpen = !disabled;

  // options가 LocationOption[]인지 string[]인지 확인
  const isLocationOptions = options.length > 0 && typeof options[0] === 'object' && 'label' in options[0];
  
  const data = useMemo(() => {
    if (isLocationOptions) {
      return (options as LocationOption[]).slice().sort((a, b) => a.label.localeCompare(b.label));
    } else {
      return (options as string[]).slice().sort((a, b) => a.localeCompare(b));
    }
  }, [options, isLocationOptions]);

  type DataItem = LocationOption | string;

  return (
    <View style={[styles.container, transparent && styles.containerTransparent]}>
      {!transparent && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity
        style={[styles.field, !canOpen && styles.fieldDisabled, transparent && styles.fieldTransparent]}
        onPress={() => canOpen && setVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={[styles.value, !displayValue && styles.placeholder]}>
          {displayValue || placeholder}
        </Text>
        <View style={{ marginLeft: spacing.sm }}>
          <ChevronDownIcon size={16} color={colors.textLight} />
        </View>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{label}</Text>
            <TouchableOpacity onPress={() => setVisible(false)}>
              <Text style={styles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          {data.length > 0 ? (
            <FlatList<DataItem>
              data={data}
              keyExtractor={(item) => {
                if (isLocationOptions) {
                  return (item as LocationOption).value;
                } else {
                  return item as string;
                }
              }}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              renderItem={({ item }) => {
                const optionValue = isLocationOptions ? (item as LocationOption).value : (item as string);
                const optionLabel = isLocationOptions ? (item as LocationOption).label : (item as string);
                const selected = optionValue === displayValue;
                return (
                  <TouchableOpacity
                    style={[styles.optionRow, selected && styles.optionRowSelected]}
                    onPress={() => {
                      onSelect(optionValue, isLocationOptions ? (item as LocationOption) : undefined);
                      setVisible(false);
                    }}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{optionLabel}</Text>
                  </TouchableOpacity>
                );
              }}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>사용 가능한 데이터가 없습니다</Text>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
};





