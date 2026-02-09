import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 50,
    paddingBottom: spacing.md,
    borderBottomWidth: 1.25,
    borderBottomColor: '#F3F4F6',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  headerButton: {
    padding: spacing.xs,
  },
  headerIcon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing.md,
  },
  placeTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.placeTypeActive,
    paddingHorizontal: spacing.sm,
    height: 30,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
    marginBottom: 20,
    gap: spacing.xs,
  },
  placeTypeText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  placeName: {
    ...typography.h1,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  location: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.xl,
    marginTop: 0,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  sparkleIcon: {
    fontSize: 16,
  },
  infoItem: {
    marginBottom: 0,
  },
  infoRowFlex: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  infoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  infoLabel: {
    ...typography.body,
    color: colors.textLight,
  },
  infoDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  waterDropsContainer: {
    flexDirection: 'row',
    marginRight: spacing.sm,
  },
  waterDrop: {
    fontSize: 20,
    color: colors.waterDrop,
    opacity: 1,
  },
  waterDropHalf: {
    fontSize: 20,
    color: colors.waterDrop,
    opacity: 0.5,
  },
  waterDropEmpty: {
    fontSize: 20,
    color: colors.textLight,
    opacity: 0.3,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  levelText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  infoButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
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
    ...typography.bodySmall,
    color: colors.textLight,
    fontWeight: '600',
  },
  infoButtonTextActive: {
    color: colors.text,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  atmosphereTag: {
    backgroundColor: colors.atmosphereClean,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  atmosphereTagText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
  notesText: {
    ...typography.body,
    color: colors.textLight,
    lineHeight: 24,
  },
});

