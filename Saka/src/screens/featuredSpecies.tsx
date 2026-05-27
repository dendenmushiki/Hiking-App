import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, StyleSheet, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useWildTrackStore } from '../store/wildtrackStore';
import { SpeciesCard } from '../components/wildtrack/SpeciesCard';
import { Ionicons } from '@expo/vector-icons';
import { BG_PANEL, TEXT_PRIMARY, TEXT_SECONDARY, BORDER_DEFAULT, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../theme/designTokens';

export default function FeaturedSpeciesScreen() {
  const { width } = useWindowDimensions();
  const itemWidth = Math.max(Math.min((width - 44) / 2, 320), 260);
  const { featuredSpecies, fetchFeaturedSpecies, selectedMountainId, createDiscovery, cacheSpecies } = useWildTrackStore();
  const [selectedSpecies, setSelectedSpecies] = useState<any | null>(null);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    fetchFeaturedSpecies(selectedMountainId);
  }, [selectedMountainId, fetchFeaturedSpecies]);

  const handleMarkDiscovered = async () => {
    if (!selectedSpecies) return;
    setMarking(true);
    const { error } = await createDiscovery(selectedSpecies.id, selectedMountainId);
    if (!error) {
      await cacheSpecies(selectedSpecies);
    }
    setMarking(false);
    setSelectedSpecies(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.title}>Featured Species</Text>
        <Text style={styles.subtitle}>Premium mountain highlights</Text>
      </View>

      <FlatList
        data={featuredSpecies}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        renderItem={({ item }) => (
          <View style={[styles.cardWrapper, { width: itemWidth }]}> 
            <SpeciesCard
              species={item}
              onPress={() => setSelectedSpecies(item)}
              isDiscovered={!!item.discovered}
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="star-outline" size={52} color={ACCENT_GOLD} />
            <Text style={styles.emptyTitle}>No featured species</Text>
            <Text style={styles.emptyText}>Featured species appear here once curated for the selected mountain.</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={!!selectedSpecies} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setSelectedSpecies(null)} />
          <View style={styles.modalContent}>
            {selectedSpecies && (
              <SpeciesCard
                species={selectedSpecies}
                onPress={() => {}}
                isDiscovered={!!selectedSpecies.discovered}
                showDiscoveryStatus={false}
              />
            )}
            {!selectedSpecies?.discovered && (
              <TouchableOpacity onPress={handleMarkDiscovered} style={styles.modalButton} disabled={marking}>
                {marking ? (
                  <ActivityIndicator color="#0E1520" />
                ) : (
                  <>
                    <Ionicons name="eye-outline" size={18} color="#0E1520" />
                    <Text style={styles.modalButtonText}>Mark discovered</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setSelectedSpecies(null)} style={styles.modalCancelButton}>
              <Text style={styles.modalCancelButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080D14',
  },
  sectionHeader: {
    paddingHorizontal: SPACING.section,
    paddingVertical: SPACING.compact,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  subtitle: {
    marginTop: 4,
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
  },
  listContent: {
    paddingHorizontal: SPACING.section,
    paddingBottom: 24,
    paddingTop: SPACING.compact,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: SPACING.compact,
  },
  cardWrapper: {
    marginBottom: SPACING.compact,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginTop: 14,
  },
  emptyText: {
    fontSize: FONT_SIZES.body,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    maxWidth: 420,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.section,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    width: '100%',
    maxWidth: 700,
    backgroundColor: BG_PANEL,
    borderRadius: RADIUS.card,
    padding: SPACING.section,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACCENT_GOLD,
    paddingVertical: 12,
    borderRadius: RADIUS.button,
    marginTop: SPACING.compact,
    gap: 8,
  },
  modalButtonText: {
    color: '#0E1520',
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  modalCancelButton: {
    marginTop: SPACING.tiny,
    alignItems: 'center',
    paddingVertical: 12,
  },
  modalCancelButtonText: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
});
