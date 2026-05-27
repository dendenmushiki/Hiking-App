import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WildTrackStats } from '../../store/wildtrackStore';
import { BG_CARD, BORDER_DEFAULT, TEXT_PRIMARY, TEXT_SECONDARY, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../../theme/designTokens';

interface ProgressCardProps {
  stats: WildTrackStats | null;
  mountainName?: string;
  onExplorePress?: () => void;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  stats,
  mountainName = 'Mt. Madjaas',
  onExplorePress,
}) => {
  if (!stats) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="leaf-outline" size={28} color={ACCENT_GOLD} />
          </View>
          <Text style={styles.emptyTitle}>Start your WildTrack journey</Text>
          <Text style={styles.emptySubtitle}>
            Discover mountain flora and fauna in a compact field guide experience.
          </Text>
          {onExplorePress && (
            <TouchableOpacity onPress={onExplorePress} style={styles.exploreButton}>
              <Ionicons name="compass-outline" size={16} color="#0E1520" />
              <Text style={styles.exploreButtonText}>Explore species</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  const percentage = Math.min(Math.max(stats.percentage, 0), 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Your discoveries</Text>
          <Text style={styles.subtitle}>{mountainName}</Text>
        </View>
        <View style={styles.percentageBadge}>
          <Text style={styles.percentageText}>{percentage}%</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${percentage}%` }]} />
        </View>
        <View style={styles.progressLabels}>
          <Text style={styles.progressLabel}>{stats.discovered_count} discovered</Text>
          <Text style={styles.progressLabel}>of {stats.total_species} species</Text>
        </View>
      </View>

      {stats.by_category && stats.by_category.length > 0 && (
        <View style={styles.categoryStats}>
          {stats.by_category.slice(0, 4).map((cat, index) => (
            <View key={index} style={styles.categoryItem}>
              <View style={styles.categoryDot} />
              <Text style={styles.categoryText}>{cat.category}: {cat.count}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: BG_CARD,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
    padding: SPACING.section,
    marginBottom: SPACING.section,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.compact,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(201,169,110,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.compact,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: FONT_SIZES.body,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.compact,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ACCENT_GOLD,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    gap: 8,
  },
  exploreButtonText: {
    color: '#0E1520',
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.compact,
  },
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  subtitle: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  percentageBadge: {
    backgroundColor: 'rgba(201,169,110,0.16)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.button,
  },
  percentageText: {
    color: ACCENT_GOLD,
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
  },
  progressContainer: {
    marginBottom: SPACING.compact,
  },
  progressBar: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: SPACING.tiny,
  },
  progressFill: {
    height: '100%',
    backgroundColor: ACCENT_GOLD,
    borderRadius: 999,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
    fontWeight: '600',
  },
  categoryStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.tiny,
    paddingTop: SPACING.tiny,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#111927',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: ACCENT_GOLD,
  },
  categoryText: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_PRIMARY,
    fontWeight: '600',
  },
});
