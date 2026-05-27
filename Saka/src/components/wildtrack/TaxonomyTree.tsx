import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaxonomyNode } from '../../types/wildtrack';
import { BG_CARD, BORDER_DEFAULT, TEXT_PRIMARY, TEXT_SECONDARY, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../../theme/designTokens';

interface TaxonomyTreeProps {
  taxonomy?: TaxonomyNode;
}

export const TaxonomyTree: React.FC<TaxonomyTreeProps> = ({ taxonomy }) => {
  const [expanded, setExpanded] = useState(true);

  if (!taxonomy) {
    return null;
  }

  const entries = [
    { label: 'Kingdom', value: taxonomy.kingdom },
    { label: 'Phylum', value: taxonomy.phylum },
    { label: 'Class', value: taxonomy.class },
    { label: 'Order', value: taxonomy.order },
    { label: 'Family', value: taxonomy.family },
    { label: 'Genus', value: taxonomy.genus },
    { label: 'Species', value: taxonomy.species },
  ];

  return (
    <View style={styles.container}>
      <Pressable style={styles.header} onPress={() => setExpanded((prev) => !prev)}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Taxonomy</Text>
          <Text style={styles.subtitle}>Compact classification</Text>
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={TEXT_SECONDARY} />
      </Pressable>
      {expanded && (
        <View style={styles.list}>
          {entries.map((entry) => (
            <View key={entry.label} style={styles.entryRow}>
              <Text style={styles.rank}>{entry.label}</Text>
              <Text style={styles.value}>{entry.value || 'Unknown'}</Text>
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
    padding: SPACING.compact,
    marginBottom: SPACING.compact,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.compact,
  },
  titleRow: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  subtitle: {
    fontSize: FONT_SIZES.label,
    color: TEXT_SECONDARY,
    marginTop: 2,
  },
  list: {
    borderTopWidth: 1,
    borderTopColor: BORDER_DEFAULT,
    paddingTop: SPACING.compact,
  },
  entryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.tiny,
  },
  rank: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
  },
  value: {
    fontSize: FONT_SIZES.body,
    color: TEXT_PRIMARY,
    fontWeight: '700',
  },
});
