import { StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';

export const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  topOverlay: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    gap: 8,
  },

  selectPanel: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginTop: spacing.xs,
    marginHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  selectPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },

  selectPanelHeaderText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },

  selectPanelToggle: {
    transform: [{ rotate: '0deg' }],
  },
  selectPanelToggleRotated: {
    transform: [{ rotate: '180deg' }],
  },

  selectRow: {
    flexDirection: 'column',
    alignItems: 'stretch',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },

  bottomSheetContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingBottom: 0,
  },

  myLocationContainer: {
    position: 'absolute',
    bottom: 100,
    left: spacing.md,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 5,
  },

  myLocationButton: {
    width: 55,
    height: 55,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.10,
    shadowRadius: 15,
    elevation: 4,
  },

  fabContainer: {
    position: 'absolute',
    bottom: 100,
    right: spacing.lg,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 5,
  },

  fab: {
    width: 55,
    height: 55,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.10,
    shadowRadius: 15,
    elevation: 4,
  },

  fabWithMargin: { marginBottom: 16 },

  fabSecondary: {
    backgroundColor: colors.background,
    width: 55,
    height: 55,
  },

  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    overflow: 'visible',
  },

  markerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.background,
  },
});

