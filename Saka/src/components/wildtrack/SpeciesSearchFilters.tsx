import React from 'react';
import { ScrollView, Text, TextInput, View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SpeciesSearchFilters as SpeciesSearchFiltersType } from '../../types/wildtrack';
import { BG_PANEL, BORDER_DEFAULT, TEXT_PRIMARY, TEXT_SECONDARY, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../../theme/designTokens';

interface SpeciesSearchFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  suggestions: string[];
  onSelectSuggestion: (value: string) => void;
  filters: SpeciesSearchFiltersType;
  setFilter: (key: keyof SpeciesSearchFiltersType, value: any) => void;
  clearFilters: () => void;
  categoryLabels: { key: string; label: string }[];
  regionOptions: { key: string; label: string }[];
  mountainOptions: { key: string; label: string }[];
  isLoading: boolean;
}

export const SpeciesSearchFilters: React.FC<SpeciesSearchFiltersProps> = ({
  query,
  onQueryChange,
  onSearch,
  suggestions,
  onSelectSuggestion,
  filters,
  setFilter,
  clearFilters,
  categoryLabels,
  regionOptions,
  mountainOptions,
  isLoading,
}) => {
  return (
    <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.panelTitle}>Search & Filters</Text>
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={TEXT_SECONDARY} />
        <TextInput
          placeholder="Search species, mountain, habitat"
          placeholderTextColor={TEXT_SECONDARY}
          value={query}
          onChangeText={onQueryChange}
          style={styles.searchInput}
          returnKeyType="search"
          onSubmitEditing={onSearch}
          autoCapitalize="none"
        />
      </View>

      {suggestions.length > 0 && (
        <View style={styles.suggestionsBox}>
          <Text style={styles.sectionLabel}>Quick suggestions</Text>
          <View style={styles.suggestionList}>
            {suggestions.slice(0, 6).map((item) => (
              <Pressable key={item} onPress={() => onSelectSuggestion(item)} style={styles.suggestionPill}>
                <Text style={styles.suggestionText}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.sectionLabel}>Category</Text>
      <View style={styles.chipWrap}>
        {categoryLabels.map((option) => (
          <Pressable
            key={option.key}
            onPress={() => setFilter('category', option.key)}
            style={[
              styles.chip,
              filters.category === option.key && styles.chipSelected,
            ]}
          >
            <Text style={[styles.chipLabel, filters.category === option.key && styles.chipLabelSelected]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Region</Text>
      <View style={styles.chipWrap}>
        {regionOptions.map((option) => (
          <Pressable
            key={option.key}
            onPress={() => setFilter('region', option.key)}
            style={[
              styles.chip,
              filters.region === option.key && styles.chipSelected,
            ]}
          >
            <Text style={[styles.chipLabel, filters.region === option.key && styles.chipLabelSelected]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Mountain focus</Text>
      <View style={styles.chipWrap}>
        {mountainOptions.map((option) => (
          <Pressable
            key={option.key}
            onPress={() => setFilter('mountain', option.key)}
            style={[
              styles.chip,
              filters.mountain === option.key && styles.chipSelected,
            ]}
          >
            <Text style={[styles.chipLabel, filters.mountain === option.key && styles.chipLabelSelected]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Advanced</Text>
      <View style={styles.toggleGrid}>
        {[
          { key: 'endemicOnly', label: 'Endemic' },
          { key: 'threatenedOnly', label: 'Threatened' },
          { key: 'nativeOnly', label: 'Native' },
          { key: 'imagesOnly', label: 'With images' },
          { key: 'recentOnly', label: 'Recently observed' },
          { key: 'highConfidenceOnly', label: 'High confidence' },
        ].map((toggle) => (
          <Pressable
            key={toggle.key}
            onPress={() => setFilter(toggle.key as keyof SpeciesSearchFiltersType, !filters[toggle.key as keyof SpeciesSearchFiltersType])}
            style={[styles.toggleBox, filters[toggle.key as keyof SpeciesSearchFiltersType] && styles.toggleBoxActive]}
          >
            <Text style={[styles.toggleLabel, filters[toggle.key as keyof SpeciesSearchFiltersType] && styles.toggleLabelActive]}>{toggle.label}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={clearFilters} style={styles.clearButton}>
        <Text style={styles.clearButtonText}>Reset filters</Text>
      </Pressable>

      <Pressable onPress={onSearch} style={[styles.primaryButton, isLoading && styles.primaryButtonDisabled]} disabled={isLoading}>
        <Text style={styles.primaryButtonText}>{isLoading ? 'Searching...' : 'Apply search'}</Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    backgroundColor: BG_PANEL,
    borderRadius: RADIUS.card,
    padding: SPACING.section,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  panelContent: {
    gap: SPACING.compact,
  },
  panelTitle: {
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0E1520',
    borderRadius: RADIUS.button,
    paddingHorizontal: SPACING.compact,
    paddingVertical: SPACING.tiny,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  searchInput: {
    flex: 1,
    color: TEXT_PRIMARY,
    fontSize: FONT_SIZES.body,
    marginLeft: SPACING.tiny,
  },
  suggestionsBox: {
    backgroundColor: '#0E1520',
    borderRadius: RADIUS.panel,
    padding: SPACING.compact,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  sectionLabel: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
    fontWeight: '700',
    marginBottom: 6,
  },
  suggestionList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.tiny,
  },
  suggestionPill: {
    backgroundColor: '#111927',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  suggestionText: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.label,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.tiny,
  },
  chip: {
    backgroundColor: '#111927',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  chipSelected: {
    backgroundColor: ACCENT_GOLD,
    borderColor: ACCENT_GOLD,
  },
  chipLabel: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.caption,
  },
  chipLabelSelected: {
    color: '#0E1520',
    fontWeight: '700',
  },
  toggleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.tiny,
  },
  toggleBox: {
    backgroundColor: '#111927',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
    minWidth: '48%',
  },
  toggleBoxActive: {
    backgroundColor: 'rgba(201,169,110,0.12)',
    borderColor: ACCENT_GOLD,
  },
  toggleLabel: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.label,
  },
  toggleLabelActive: {
    color: ACCENT_GOLD,
    fontWeight: '700',
  },
  clearButton: {
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
    borderRadius: RADIUS.card,
    paddingVertical: 14,
    alignItems: 'center',
  },
  clearButtonText: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  primaryButton: {
    backgroundColor: ACCENT_GOLD,
    borderRadius: RADIUS.button,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: 'rgba(201,169,110,0.35)',
  },
  primaryButtonText: {
    color: '#0E1520',
    fontWeight: '800',
    fontSize: FONT_SIZES.body,
  },
});
