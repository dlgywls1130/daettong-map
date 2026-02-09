import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 100,
  },
  containerTransparent: {
    marginBottom: 0,
    flex: 1,
    minWidth: 100,
  },
  label: {
    ...typography.caption,
    color: colors.textLight,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  fieldTransparent: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  fieldDisabled: {
    opacity: 0.5,
  },
  value: {
    ...typography.bodySmall,
    color: colors.text,
    flex: 1,
  },
  placeholder: {
    color: colors.textLight,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    top: 120,
    bottom: 120,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  sheetTitle: {
    ...typography.h3,
    color: colors.text,
  },
  close: {
    fontSize: 20,
    color: colors.text,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
  optionRow: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  optionRowSelected: {
    backgroundColor: colors.tag,
  },
  optionText: {
    ...typography.body,
    color: colors.text,
  },
  optionTextSelected: {
    fontWeight: '700',
  },
  emptyContainer: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textLight,
    textAlign: 'center',
  },
});

