import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  handleContainer: {
    paddingTop: spacing.sm,
    paddingBottom: 0,
    alignItems: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: borderRadius.full,
  },
  scrollContent: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: spacing.md,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: spacing.sm,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.placeTypeActive,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  categoryText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  placeName: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  infoTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: 0,
  },
  levelTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F4FD',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '400',
    color: '#2D2D2D',
  },
  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  genderButton: {
    backgroundColor: colors.genderSeparated,
  },
  genderButtonActive: {
    backgroundColor: colors.genderSeparated,
  },
  accessButton: {
    backgroundColor: colors.accessFree,
  },
  accessButtonActive: {
    backgroundColor: colors.primary,
  },
  infoButtonText: {
    fontSize: 12,
    fontWeight: '400',
    color: '#2D2D2D',
  },
  infoButtonTextActive: {
    fontSize: 12,
    fontWeight: '400',
    color: '#2D2D2D',
  },
  atmosphereTag: {
    backgroundColor: colors.atmosphereClean,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  atmosphereTagText: {
    fontSize: 12,
    fontWeight: '400',
    color: '#2D2D2D',
  },
});

