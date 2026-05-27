import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, StyleSheet, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useWildTrackStore } from '../store/wildtrackStore';
import { SpeciesCard } from '../components/wildtrack/SpeciesCard';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BG_PANEL, TEXT_PRIMARY, TEXT_SECONDARY, BORDER_DEFAULT, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../theme/designTokens';

export default function DiscoveriesScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const itemWidth = Math.max(Math.min((width - 44) / 2, 320), 260);
  const { discoveries, fetchDiscoveries, selectedMountainId, removeDiscovery } = useWildTrackStore();
  const [selectedDiscovery, setSelectedDiscovery] = useState<any | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    fetchDiscoveries(selectedMountainId);
  }, [selectedMountainId, fetchDiscoveries]);

  const handleRemoveDiscovery = async () => {
    if (!selectedDiscovery) return;
    setRemoving(true);

    const { error } = await removeDiscovery(selectedDiscovery.id);

    if (!error) {
      setSelectedDiscovery(null);
    }

    setRemoving(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={22} color={TEXT_PRIMARY} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Your Discoveries</Text>
          <Text style={styles.subtitle}>Trail findings and mountain trophies.</Text>
        </View>
      </View>

      {discoveries.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="trophy-outline" size={72} color={ACCENT_GOLD} />
          <Text style={styles.emptyTitle}>No discoveries yet</Text>
          <Text style={styles.emptyText}>Explore the trail to discover species and build your local wildlife log.</Text>
        </View>
      ) : (
        <FlatList
          data={discoveries}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={({ item }) => (
            <View style={[styles.gridItem, { width: itemWidth }]}> 
              <SpeciesCard
                species={{
                  id: item.species_id,
                  scientific_name: item.scientific_name || 'Unknown',
                  common_name: item.common_name || 'Unknown',
                  category: item.category || 'Others',
                  conservation_status: item.conservation_status,
                  image_url: item.image_url,
                  discovered: true,
                }}
                onPress={() => setSelectedDiscovery(item)}
                isDiscovered={true}
              />
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal visible={!!selectedDiscovery} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setSelectedDiscovery(null)} />
          <View style={styles.modalContent}>
            {selectedDiscovery && (
              <SpeciesCard
                species={{
                  id: selectedDiscovery.species_id,
                  scientific_name: selectedDiscovery.scientific_name || 'Unknown',
                  common_name: selectedDiscovery.common_name || 'Unknown',
                  category: selectedDiscovery.category || 'Others',
                  conservation_status: selectedDiscovery.conservation_status,
                  image_url: selectedDiscovery.image_url,
                  discovered: true,
                }}
                onPress={() => {}}
                isDiscovered={true}
                showDiscoveryStatus={false}
              />
            )}
            <TouchableOpacity onPress={handleRemoveDiscovery} style={styles.removeButton} disabled={removing}>
              {removing ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Ionicons name="trash-outline" size={20} color="#FFF" />
                  <Text style={styles.removeButtonText}>Remove discovery</Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSelectedDiscovery(null)} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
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
    paddingTop: SPACING.large,
    paddingBottom: SPACING.compact,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.compact,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.button,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  subtitle: {
    marginTop: 4,
    fontSize: FONT_SIZES.body,
    color: TEXT_SECONDARY,
  },
  listContent: {
    paddingHorizontal: SPACING.section,
    paddingBottom: SPACING.large,
    paddingTop: SPACING.compact,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: SPACING.compact,
  },
  gridItem: {
    marginBottom: SPACING.compact,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.section,
  },
  emptyTitle: {
    marginTop: SPACING.compact,
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  emptyText: {
    marginTop: SPACING.small,
    fontSize: FONT_SIZES.body,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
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
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    borderRadius: RADIUS.button,
    marginTop: SPACING.compact,
    gap: 8,
  },
  removeButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  cancelButton: {
    marginTop: SPACING.small,
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelButtonText: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
});
