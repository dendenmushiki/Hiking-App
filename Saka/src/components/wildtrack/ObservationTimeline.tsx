import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { OccurrenceRecord } from '../../types/wildtrack';
import { BG_CARD, BORDER_DEFAULT, TEXT_PRIMARY, TEXT_SECONDARY, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../../theme/designTokens';

interface ObservationTimelineProps {
  observations?: OccurrenceRecord[];
}

export const ObservationTimeline: React.FC<ObservationTimelineProps> = ({ observations = [] }) => {
  const visible = observations.slice(0, 5);

  if (visible.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Observation timeline</Text>
        <Text style={styles.emptyText}>No recent field observations available yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Observation timeline</Text>
      {visible.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={styles.marker} />
          <View style={styles.detailBlock}>
            <Text style={styles.when}>{item.recordedAt ? new Date(item.recordedAt).toLocaleDateString() : 'Unknown date'}</Text>
            <Text style={styles.where}>{item.locality || item.country || 'Unknown location'}</Text>
            <Text style={styles.meta}>{item.habitat || item.dataset || item.confidence || ''}</Text>
          </View>
        </View>
      ))}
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
  title: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    marginBottom: SPACING.compact,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.compact,
    marginBottom: SPACING.compact,
  },
  marker: {
    width: 10,
    height: 10,
    borderRadius: 99,
    backgroundColor: ACCENT_GOLD,
    marginTop: 6,
  },
  detailBlock: {
    flex: 1,
  },
  when: {
    fontSize: FONT_SIZES.body,
    color: TEXT_PRIMARY,
    fontWeight: '700',
  },
  where: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  meta: {
    fontSize: FONT_SIZES.label,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  emptyText: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.body,
  },
});
