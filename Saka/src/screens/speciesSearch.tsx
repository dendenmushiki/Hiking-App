import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SpeciesCard } from '../components/wildtrack/SpeciesCard';
import { SpeciesSearchFilters } from '../components/wildtrack/SpeciesSearchFilters';
import { TaxonomyTree } from '../components/wildtrack/TaxonomyTree';
import { DistributionMap } from '../components/wildtrack/DistributionMap';
import { ObservationTimeline } from '../components/wildtrack/ObservationTimeline';
import { SpeciesGallery } from '../components/wildtrack/SpeciesGallery';
import { useSpeciesSearch } from '../hooks/useSpeciesSearch';
import { useSpeciesDetails } from '../hooks/useSpeciesDetails';
import { useOccurrenceData } from '../hooks/useOccurrenceData';
import { useWildTrackStore } from '../store/wildtrackStore';
import { useRouter } from 'expo-router';
import { BG_PANEL, TEXT_PRIMARY, TEXT_SECONDARY, BORDER_DEFAULT, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../theme/designTokens';

export default function SpeciesSearchScreen() {
  const router = useRouter();
  const { selectedMountainId, createDiscovery, cacheSpecies } = useWildTrackStore();
  const {
    query,
    setQuery,
    filters,
    setFilter,
    clearFilters,
    categoryLabels,
    regionOptions,
    mountainOptions,
    results,
    suggestions,
    isFetching,
    hasMore,
    expandResults,
    selectSuggestion,
  } = useSpeciesSearch();

  const { detail, loadSpeciesDetails, clearSpeciesDetails } = useSpeciesDetails();
  const { records, isLoading: occLoading, loadOccurrenceData } = useOccurrenceData();

  const [selectedSpecies, setSelectedSpecies] = useState<any | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [marking, setMarking] = useState(false);
  const dimensions = useWindowDimensions();

  const leftPanelWidth = Math.min(360, dimensions.width * 0.28);
  const cardWidth = Math.max(Math.min((dimensions.width - leftPanelWidth - 48) / 2, 320), 260);

  const handleSelectSpecies = async (item: any) => {
    setSelectedSpecies(item);
    setModalOpen(true);
    await loadSpeciesDetails(item);
  };

  useEffect(() => {
    if (!detail) return;
    loadOccurrenceData(detail.gbif_id, detail.inaturalist_id);
  }, [detail, loadOccurrenceData]);

  const handleMarkDiscovered = async () => {
    if (!selectedSpecies) return;
    setMarking(true);

    const speciesId = typeof selectedSpecies.id === 'number'
      ? selectedSpecies.id
      : selectedSpecies.gbif_id || selectedSpecies.inaturalist_id;

    const { error: discoveryError } = await createDiscovery(speciesId, selectedMountainId);
    if (!discoveryError) {
      await cacheSpecies(selectedSpecies);
    }

    setMarking(false);
    setModalOpen(false);
    setSelectedSpecies(null);
    clearSpeciesDetails();
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedSpecies(null);
    clearSpeciesDetails();
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonGrid}>
      {Array.from({ length: 4 }).map((_, index) => (
        <View key={index} style={[styles.skeletonCard, { width: cardWidth }]} />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.compactHeader}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={TEXT_PRIMARY} />
        </Pressable>
        <View>
          <Text style={styles.heading}>WildTrack Explorer</Text>
          <Text style={styles.subheading}>Discover Philippine mountain biodiversity</Text>
        </View>
      </View>

      <View style={styles.mainArea}>
        <View style={[styles.leftPanel, { width: leftPanelWidth }]}> 
          <SpeciesSearchFilters
            query={query}
            onQueryChange={setQuery}
            onSearch={() => {}}
            suggestions={suggestions}
            onSelectSuggestion={selectSuggestion}
            filters={filters}
            setFilter={setFilter}
            clearFilters={clearFilters}
            categoryLabels={categoryLabels}
            regionOptions={regionOptions}
            mountainOptions={mountainOptions}
            isLoading={isFetching}
          />
        </View>

        <View style={styles.rightPanel}>
          <View style={styles.summaryBar}>
            <View>
              <Text style={styles.resultsTitle}>Explorer results</Text>
              <Text style={styles.resultsSubtitle}>{results.length} species loaded{isFetching ? ' · fetching...' : ''}</Text>
            </View>
            <View style={styles.summaryBadges}>
              <View style={styles.summaryBadge}><Text style={styles.summaryBadgeText}>{filters.category !== 'all' ? filters.category : 'All categories'}</Text></View>
              <View style={styles.summaryBadge}><Text style={styles.summaryBadgeText}>{filters.region === 'philippines' ? 'Philippines only' : regionOptions.find((option) => option.key === filters.region)?.label}</Text></View>
            </View>
          </View>

          {isFetching ? renderSkeleton() : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.id?.toString() || item.scientific_name}
              contentContainerStyle={styles.resultsGrid}
              numColumns={2}
              columnWrapperStyle={styles.columnWrapper}
              renderItem={({ item }) => (
                <View style={[styles.cardWrapper, { width: cardWidth }]}>
                  <SpeciesCard
                    species={item}
                    onPress={() => handleSelectSpecies(item)}
                    showDiscoveryStatus={false}
                  />
                </View>
              )}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Ionicons name="earth-outline" size={64} color={ACCENT_GOLD} />
                  <Text style={styles.emptyTitle}>{query ? 'No matching species' : 'Start searching the biodiversity database'}</Text>
                  <Text style={styles.emptyText}>Use the left filters to narrow your search by mountain, category, endemic status, or habitat.</Text>
                </View>
              }
              ListFooterComponent={hasMore && (
                <Pressable style={styles.loadMoreButton} onPress={expandResults}>
                  <Text style={styles.loadMoreText}>Load more species</Text>
                </Pressable>
              )}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalPanel}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{detail?.common_name || detail?.scientific_name}</Text>
              <Pressable onPress={handleCloseModal} style={styles.closeModalButton}>
                <Ionicons name="close" size={22} color={TEXT_SECONDARY} />
              </Pressable>
            </View>
            <View style={styles.modalContent}>
              <View style={styles.modalBody}>
                <View style={styles.modalLeft}>
                  <SpeciesGallery images={detail?.gallery_images || [detail?.image_url].filter(Boolean) as string[]} />
                  <View style={styles.quickFactsCard}>
                    <Text style={styles.cardTitle}>Quick facts</Text>
                    <Text style={styles.factLabel}>Scientific name</Text>
                    <Text style={styles.factText}>{detail?.scientific_name}</Text>
                    <Text style={styles.factLabel}>Common name</Text>
                    <Text style={styles.factText}>{detail?.common_name}</Text>
                    <Text style={styles.factLabel}>Taxon rank</Text>
                    <Text style={styles.factText}>{detail?.taxon_rank || 'Species'}</Text>
                    <Text style={styles.factLabel}>Status</Text>
                    <Text style={styles.factText}>{detail?.conservation_status || 'Data deficient'}</Text>
                  </View>
                </View>
                <View style={styles.modalRight}>
                  {occLoading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color={ACCENT_GOLD} />
                      <Text style={styles.loadingText}>Loading occurrence activity...</Text>
                    </View>
                  ) : (
                    <>
                      <TaxonomyTree taxonomy={detail?.taxonomy} />
                      <DistributionMap occurrences={records} />
                      <ObservationTimeline observations={records} />
                    </>
                  )}
                </View>
              </View>
            </View>
            <View style={styles.modalFooter}>
              <Pressable style={styles.modalAction} onPress={() => {}}>
                <Ionicons name="share-social-outline" size={16} color="#0F172A" />
                <Text style={styles.modalActionText}>Share Species</Text>
              </Pressable>
              <Pressable style={[styles.modalAction, styles.modalActionPrimary]} onPress={handleMarkDiscovered} disabled={marking}>
                <Ionicons name="heart-outline" size={16} color="#FFFFFF" />
                <Text style={[styles.modalActionText, styles.modalActionTextPrimary]}>{marking ? 'Saving...' : 'Mark discovered'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#080D14',
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.section,
    paddingVertical: SPACING.compact,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  backBtn: {
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADIUS.button,
  },
  heading: {
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  subheading: {
    marginTop: 4,
    fontSize: FONT_SIZES.body,
    color: TEXT_SECONDARY,
    maxWidth: '84%',
  },
  mainArea: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.compact,
    paddingHorizontal: SPACING.section,
    paddingVertical: SPACING.section,
  },
  leftPanel: {
    minWidth: 280,
    backgroundColor: '#111927',
    borderRadius: RADIUS.card,
    padding: SPACING.compact,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  rightPanel: {
    flex: 1,
    backgroundColor: BG_PANEL,
    borderRadius: RADIUS.card,
    padding: SPACING.compact,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.compact,
  },
  resultsTitle: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  resultsSubtitle: {
    marginTop: 4,
    fontSize: FONT_SIZES.body,
    color: TEXT_SECONDARY,
  },
  summaryBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.tiny,
  },
  summaryBadge: {
    backgroundColor: '#111927',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.compact,
    paddingVertical: SPACING.tiny,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  summaryBadgeText: {
    color: TEXT_PRIMARY,
    fontSize: FONT_SIZES.label,
    fontWeight: '700',
  },
  resultsGrid: {
    paddingBottom: SPACING.section,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: SPACING.compact,
  },
  cardWrapper: {
    marginBottom: SPACING.compact,
  },
  emptyState: {
    marginTop: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 18,
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    textAlign: 'center',
  },
  emptyText: {
    marginTop: SPACING.small,
    fontSize: FONT_SIZES.body,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    maxWidth: 420,
  },
  loadMoreButton: {
    alignSelf: 'center',
    marginTop: SPACING.compact,
    backgroundColor: ACCENT_GOLD,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.section,
    paddingVertical: SPACING.small,
  },
  loadMoreText: {
    color: '#0E1520',
    fontWeight: '800',
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: SPACING.section,
  },
  skeletonCard: {
    height: 280,
    backgroundColor: '#131B2B',
    borderRadius: RADIUS.card,
    marginBottom: SPACING.compact,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.compact,
  },
  modalPanel: {
    width: '100%',
    maxWidth: 1120,
    maxHeight: '92%',
    backgroundColor: BG_PANEL,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.compact,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_DEFAULT,
  },
  modalTitle: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  closeModalButton: {
    padding: SPACING.tiny,
  },
  modalContent: {
    padding: SPACING.section,
  },
  modalBody: {
    flexDirection: 'row',
    gap: SPACING.section,
  },
  modalLeft: {
    flex: 1,
  },
  modalRight: {
    flex: 1,
  },
  quickFactsCard: {
    backgroundColor: '#0E1520',
    borderRadius: RADIUS.card,
    padding: SPACING.compact,
    marginTop: SPACING.section,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  cardTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    marginBottom: SPACING.compact,
  },
  factLabel: {
    fontSize: FONT_SIZES.label,
    color: TEXT_SECONDARY,
    textTransform: 'uppercase',
    marginTop: SPACING.small,
  },
  factText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginTop: 4,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.compact,
    borderTopWidth: 1,
    borderTopColor: BORDER_DEFAULT,
    gap: SPACING.compact,
  },
  modalAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.tiny,
    borderRadius: RADIUS.pill,
    backgroundColor: '#111927',
    paddingVertical: SPACING.small,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  modalActionPrimary: {
    backgroundColor: ACCENT_GOLD,
    borderColor: ACCENT_GOLD,
  },
  modalActionText: {
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  modalActionTextPrimary: {
    color: '#0E1520',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.section,
    minHeight: 260,
  },
  loadingText: {
    marginTop: SPACING.small,
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.body,
    textAlign: 'center',
  },
});
