import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { OccurrenceRecord } from '../../types/wildtrack';
import { BG_CARD, BORDER_DEFAULT, TEXT_PRIMARY, TEXT_SECONDARY, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../../theme/designTokens';

interface DistributionMapProps {
  occurrences?: OccurrenceRecord[];
}

export const DistributionMap: React.FC<DistributionMapProps> = ({ occurrences = [] }) => {
  const summary = {
    total: occurrences.length,
    philippine: occurrences.filter((record) => record.country?.toLowerCase().includes('philippines')).length,
    mountain: occurrences.filter((record) => record.locality?.toLowerCase().includes('mt.') || record.locality?.toLowerCase().includes('mount')).length,
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Distribution</Text>
        <Text style={styles.subtitle}>Mountain occurrence preview</Text>
      </View>
      <View style={styles.mapCard}>
        <View style={styles.mapGraphic}>
          <View style={[styles.marker, styles.markerNorth]} />
          <View style={[styles.marker, styles.markerCentral]} />
          <View style={[styles.marker, styles.markerSouth]} />
        </View>
        <View style={styles.mapStats}>
          <Text style={styles.statTitle}>Observation points</Text>
          <Text style={styles.statValue}>{summary.total}</Text>
          <Text style={styles.statDetail}>{summary.philippine} PH records</Text>
          <Text style={styles.statDetail}>{summary.mountain} mountain hotspots</Text>
        </View>
      </View>
      <View style={styles.badgeRow}>
        <View style={styles.badge}><Text style={styles.badgeText}>{summary.total} sightings</Text></View>
        <View style={styles.badge}><Text style={styles.badgeText}>{summary.philippine} PH</Text></View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: BG_CARD,
    borderRadius: RADIUS.card,
    padding: SPACING.compact,
    marginBottom: SPACING.compact,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  headerRow: {
    marginBottom: SPACING.compact,
  },
  title: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  subtitle: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
    marginTop: 4,
  },
  mapCard: {
    backgroundColor: '#0E1520',
    borderRadius: RADIUS.panel,
    padding: SPACING.compact,
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapGraphic: {
    width: 120,
    height: 96,
    borderRadius: 18,
    backgroundColor: '#111927',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.compact,
  },
  marker: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 99,
    backgroundColor: ACCENT_GOLD,
    borderWidth: 1,
    borderColor: BG_CARD,
  },
  markerNorth: {
    top: 18,
    left: 42,
  },
  markerCentral: {
    top: 36,
    left: 80,
  },
  markerSouth: {
    top: 66,
    left: 30,
  },
  mapStats: {
    flex: 1,
  },
  statTitle: {
    fontSize: FONT_SIZES.body,
    color: TEXT_PRIMARY,
    fontWeight: '700',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    color: ACCENT_GOLD,
    fontWeight: '800',
    marginBottom: 4,
  },
  statDetail: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
    marginBottom: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: SPACING.compact,
    marginTop: SPACING.compact,
  },
  badge: {
    backgroundColor: '#111927',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  badgeText: {
    color: TEXT_PRIMARY,
    fontSize: FONT_SIZES.caption,
  },
});
