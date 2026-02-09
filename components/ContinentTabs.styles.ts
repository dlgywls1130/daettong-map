import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../constants/theme';

export const styles = StyleSheet.create({
  shadowContainer: {
    marginHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.10,
    shadowRadius: 15,
    elevation: 4,
  },
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 41943000,
    overflow: 'hidden',
  },
  tabsContainer: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
  },
  tabPill: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
    flexShrink: 0,
  },
  tabPillActive: {
    backgroundColor: '#FFE8E8',
    borderRadius: 41943000,
  },
  tabPillText: {
    ...typography.bodySmall,
    color: colors.textLight,
    fontWeight: '600',
  },
  tabPillTextActive: {
    color: colors.text,
  },
});

