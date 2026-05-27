import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useWildTrackStore, Species } from '../store/wildtrackStore';
import { SpeciesCarousel } from '../components/wildtrack/SpeciesCarousel';
import { ProgressCard } from '../components/wildtrack/ProgressCard';
import { getMountainBiodiversity } from '../data/curatedSpecies';
import { TEXT_PRIMARY } from '../theme/designTokens';

const MOUNTAINS = [
  { id: '1', name: 'Mt. Madjaas', image: require('../../assets/images/Mt. Madjaas.jpg') },
  { id: '2', name: 'Mt. Guiting-Guiting', image: require('../../assets/images/Mt. Guiting-Guiting.jpg') },
  { id: '3', name: 'Mt. Pulag', image: require('../../assets/images/Mt. Pulag.jpg') },
  { id: '4', name: 'Mt. Apo', image: require('../../assets/images/Mt. Apo.jpg') },
  { id: '5', name: 'Mt. Mayon', image: require('../../assets/images/Mt. Mayon.jpg') },
  { id: '6', name: 'Mt. Kanlaon', image: require('../../assets/images/Mt. Kanlaon.jpg') },
];

export default function WildTrackScreen() {
  const router = useRouter();
  const {
    selectedMountainId,
    setSelectedMountainId,
    featuredSpecies,
    mountainSpecies,
    stats,
    isLoading,
    fetchFeaturedSpecies,
    fetchMountainSpecies,
    fetchStats,
    fetchMountainBiodiversity,
    mountainBiodiversity,
    createDiscovery,
  } = useWildTrackStore();

  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null);
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [showMountainInfo, setShowMountainInfo] = useState(false);

  const currentMountain = MOUNTAINS.find(m => m.id === selectedMountainId) || MOUNTAINS[0];
  const localMountainInfo = getMountainBiodiversity(selectedMountainId);

  const loadWildTrackData = useCallback(async () => {
    console.log(`[WildTrack] Loading data for mountain: ${selectedMountainId}`);
    await Promise.all([
      fetchFeaturedSpecies(selectedMountainId),
      fetchMountainSpecies(selectedMountainId),
      fetchStats(selectedMountainId),
      fetchMountainBiodiversity(selectedMountainId),
    ]);
  }, [selectedMountainId, fetchFeaturedSpecies, fetchMountainSpecies, fetchStats, fetchMountainBiodiversity]);

  useEffect(() => {
    console.log('[WildTrack] WildTrack screen mounted');
    loadWildTrackData();
  }, [loadWildTrackData]);

  const handleSpeciesPress = (species: Species) => {
    setSelectedSpecies(species);
    setShowLockedModal(true);
  };

  const handleDiscoverSpecies = async () => {
    if (!selectedSpecies) return;

    console.log(`[WildTrack] Marking species as discovered: ${selectedSpecies.common_name}`);
    const { error } = await createDiscovery(
      selectedSpecies.id,
      selectedMountainId,
    );

    if (!error) {
      setShowLockedModal(false);
      setSelectedSpecies(null);
      await loadWildTrackData();
    }
  };

  const mountainInfo = mountainBiodiversity || localMountainInfo;

  const displayMountainInfo = mountainInfo ? {
    ...mountainInfo,
    curated_species_count: (mountainInfo as any).curated_species_count || (mountainInfo as any).curatedSpeciesCount || 0,
    endemic_species_count: (mountainInfo as any).endemic_species_count || (mountainInfo as any).endemicSpeciesCount || 0,
    conservation_status: (mountainInfo as any).conservation_status || (mountainInfo as any).conservationStatus || '',
  } : null;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.sectionLabel}>WildTrack</Text>
            <Text style={styles.screenTitle}>Mountain biodiversity explorer</Text>
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={() => router.push('/speciesSearch')}>
            <Ionicons name="search" size={18} color="#FFFFFF" />
            <Text style={styles.searchButtonText}>Explore species</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mountainSelector}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {MOUNTAINS.map((mountain) => (
              <TouchableOpacity
                key={mountain.id}
                onPress={() => setSelectedMountainId(mountain.id)}
                style={[
                  styles.mountainButton,
                  selectedMountainId === mountain.id && styles.mountainButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.mountainButtonText,
                    selectedMountainId === mountain.id && styles.mountainButtonTextActive,
                  ]}
                >
                  {mountain.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            onPress={() => setShowMountainInfo(!showMountainInfo)}
            style={styles.mountainInfoHeader}
          >
            <View style={styles.mountainInfoTitleRow}>
              <Ionicons name="information-circle" size={20} color="#C9A96E" />
              <Text style={styles.mountainInfoTitle}>Mountain Biodiversity</Text>
            </View>
            <Ionicons
              name={showMountainInfo ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="rgba(255,255,255,0.7)"
            />
          </TouchableOpacity>

          {showMountainInfo && displayMountainInfo && (
            <View style={styles.mountainInfoContent}>
              <Text style={styles.mountainInfoDescription}>{displayMountainInfo.description}</Text>
              <View style={styles.mountainInfoStats}>
                <View style={styles.mountainInfoStat}>
                  <Text style={styles.mountainInfoStatValue}>{displayMountainInfo.curated_species_count}</Text>
                  <Text style={styles.mountainInfoStatLabel}>Curated Species</Text>
                </View>
                <View style={styles.mountainInfoStat}>
                  <Text style={styles.mountainInfoStatValue}>{displayMountainInfo.endemic_species_count}</Text>
                  <Text style={styles.mountainInfoStatLabel}>Endemic Species</Text>
                </View>
              </View>
              <View style={styles.mountainInfoTags}>
                <Text style={styles.mountainInfoTag}>{displayMountainInfo.ecosystem}</Text>
                <Text style={[styles.mountainInfoTag, styles.mountainInfoTagConservation]}>{displayMountainInfo.conservation_status}</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <ProgressCard
            stats={stats}
            mountainName={currentMountain.name}
            onExplorePress={() => router.push('/speciesSearch')}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.quickActions}>
            <TouchableOpacity onPress={() => router.push('/discoveries')} style={styles.quickActionButton}>
              <Ionicons name="trophy-outline" size={24} color="#C9A96E" />
              <Text style={styles.quickActionLabel}>Discoveries</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/featuredSpecies')} style={styles.quickActionButton}>
              <Ionicons name="star-outline" size={24} color="#C9A96E" />
              <Text style={styles.quickActionLabel}>Featured</Text>
            </TouchableOpacity>
          </View>
        </View>

        {featuredSpecies.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Featured Endemic Species</Text>
            <SpeciesCarousel
              species={featuredSpecies}
              onSpeciesPress={handleSpeciesPress}
              discoveredSpecies={new Set()}
            />
          </View>
        )}

        {mountainSpecies.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Species Around This Mountain</Text>
            <View style={styles.speciesGrid}>
              {mountainSpecies.slice(0, 6).map((species) => (
                <TouchableOpacity key={species.id} onPress={() => handleSpeciesPress(species)} style={styles.gridItem}>
                  <View style={styles.gridItemImage}>
                    {species.image_url ? (
                      <Image source={{ uri: species.image_url }} style={styles.gridImage} resizeMode="cover" />
                    ) : (
                      <Image source={require('../../assets/images/wildtrackdefaultimg.png')} style={styles.gridImage} resizeMode="contain" />
                    )}
                  </View>
                  <Text style={styles.gridItemName} numberOfLines={1}>{species.common_name}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {mountainSpecies.length > 6 && (
              <TouchableOpacity onPress={() => router.push('/speciesSearch')} style={styles.viewAllButton}>
                <Text style={styles.viewAllButtonText}>View All Species</Text>
                <Ionicons name="chevron-forward" size={16} color={TEXT_PRIMARY} />
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.spacer} />
      </ScrollView>

      <Modal visible={showLockedModal} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowLockedModal(false)}>
          <View style={styles.speciesModalContent}>
            {selectedSpecies && (
              <>
                <View style={styles.speciesModalImageContainer}>
                  {selectedSpecies.image_url ? (
                    <Image source={{ uri: selectedSpecies.image_url }} style={styles.speciesModalImage} resizeMode="cover" />
                  ) : (
                    <Image source={require('../../assets/images/wildtrackdefaultimg.png')} style={styles.speciesModalImage} resizeMode="contain" />
                  )}
                </View>
                <View style={styles.speciesModalInfo}>
                  <Text style={styles.speciesModalName}>{selectedSpecies.common_name}</Text>
                  <Text style={styles.speciesModalScientific}>{selectedSpecies.scientific_name}</Text>
                  {selectedSpecies.description && <Text style={styles.speciesModalDescription}>{selectedSpecies.description}</Text>}
                  {selectedSpecies.habitat && (
                    <View style={styles.speciesModalMeta}>
                      <Ionicons name="location-outline" size={16} color="#C9A96E" />
                      <Text style={styles.speciesModalMetaText}>{selectedSpecies.habitat}</Text>
                    </View>
                  )}
                  {selectedSpecies.category && (
                    <View style={styles.speciesModalMeta}>
                      <Ionicons name="pricetag-outline" size={16} color="#C9A96E" />
                      <Text style={styles.speciesModalMetaText}>{selectedSpecies.category}</Text>
                    </View>
                  )}
                </View>
                {!selectedSpecies.discovered ? (
                  <TouchableOpacity onPress={handleDiscoverSpecies} style={styles.speciesModalButton} disabled={isLoading}>
                    {isLoading ? (
                      <ActivityIndicator color="#0E1520" />
                    ) : (
                      <>
                        <Ionicons name="eye-outline" size={20} color="#0E1520" />
                        <Text style={styles.speciesModalButtonText}>Mark as discovered</Text>
                      </>
                    )}
                  </TouchableOpacity>
                ) : (
                  <View style={styles.speciesModalDiscovered}>
                    <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
                    <Text style={styles.speciesModalDiscoveredText}>Already discovered</Text>
                  </View>
                )}
                <TouchableOpacity onPress={() => setShowLockedModal(false)} style={styles.speciesModalCancelButton}>
                  <Text style={styles.speciesModalCancelButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080D14',
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    color: '#C9A96E',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#111927',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 10,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  hero: {
    height: 200,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  searchPlaceholder: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    marginLeft: 8,
    opacity: 0.9,
  },
  heroContent: {
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
  },
  mountainSelector: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  mountainButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#111927',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  mountainButtonActive: {
    backgroundColor: '#C9A96E',
    borderColor: '#C9A96E',
  },
  mountainButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  mountainButtonTextActive: {
    color: '#0E1520',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  mountainInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  mountainInfoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mountainInfoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  mountainInfoContent: {
    backgroundColor: '#0E1520',
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  mountainInfoDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
    marginBottom: 12,
  },
  mountainInfoStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  mountainInfoStat: {
    alignItems: 'center',
  },
  mountainInfoStatValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  mountainInfoStatLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  mountainInfoTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mountainInfoTag: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    backgroundColor: '#111927',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  mountainInfoTagConservation: {
    backgroundColor: '#C9A96E',
    color: '#0E1520',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#111927',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  speciesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  gridItem: {
    width: '50%',
    padding: 8,
  },
  gridItemImage: {
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    position: 'relative',
    backgroundColor: '#0E1520',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  lockedImage: {
    opacity: 0.5,
    filter: 'grayscale(100%)',
  },
  gridImagePlaceholder: {
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridItemName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  viewAllButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginRight: 4,
  },
  spacer: {
    height: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  speciesModalContent: {
    backgroundColor: '#0E1520',
    borderRadius: 16,
    padding: 0,
    width: '100%',
    maxWidth: 520,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  speciesModalImageContainer: {
    height: 200,
  },
  speciesModalImage: {
    width: '100%',
    height: '100%',
  },
  speciesModalInfo: {
    padding: 16,
  },
  speciesModalName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  speciesModalScientific: {
    fontSize: 13,
    color: '#C9A96E',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  speciesModalDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 20,
    marginBottom: 12,
  },
  speciesModalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  speciesModalMetaText: {
    fontSize: 13,
    color: '#6B7280',
  },
  speciesModalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C9A96E',
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 10,
    gap: 8,
  },
  speciesModalButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  speciesModalDiscovered: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0E2F1F',
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 10,
    gap: 8,
  },
  speciesModalDiscoveredText: {
    color: '#C9F7D0',
    fontSize: 14,
    fontWeight: '600',
  },
  speciesModalCancelButton: {
    paddingVertical: 12,
    marginHorizontal: 20,
  },
  speciesModalCancelButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
