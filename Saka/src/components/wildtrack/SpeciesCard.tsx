import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BG_CARD, BORDER_DEFAULT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_MUTED, ACCENT_GOLD, RADIUS, FONT_SIZES, SPACING } from '../../theme/designTokens';

export interface SpeciesCardProps {
  species: any;
  onPress: () => void;
  isDiscovered?: boolean;
  showDiscoveryStatus?: boolean;
}

export const SpeciesCard: React.FC<SpeciesCardProps> = ({ species, onPress, isDiscovered = false, showDiscoveryStatus = true }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <Pressable onPress={onPress} style={styles.card} android_ripple={{ color: 'rgba(255,255,255,0.08)' }}>
      <View style={styles.thumbnailWrapper}>
        {species.image_url && !imageError ? (
          <Image source={{ uri: species.image_url }} style={styles.thumbnailImage} resizeMode="cover" onError={() => setImageError(true)} />
        ) : (
          <View style={styles.thumbnailFallback}>
            <Ionicons name="image-outline" size={28} color={TEXT_MUTED} />
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.commonName} numberOfLines={1}>{species.common_name || 'Unknown species'}</Text>
        <Text style={styles.scientificName} numberOfLines={1}>{species.scientific_name || 'Unknown'}</Text>
        <Text style={styles.synopsis} numberOfLines={2}>{species.description || 'Compact field guide entry.'}</Text>

        <View style={styles.metaRow}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{species.category || 'Unknown'}</Text>
          </View>
          {showDiscoveryStatus && (
            <View style={[styles.statusPill, isDiscovered ? styles.statusPillDiscovered : styles.statusPillLocked]}>
              <Ionicons name={isDiscovered ? 'checkmark-circle' : 'lock-closed'} size={12} color={isDiscovered ? ACCENT_GOLD : TEXT_MUTED} />
              <Text style={[styles.statusText, isDiscovered ? styles.statusTextDiscovered : styles.statusTextLocked]}>{isDiscovered ? 'Discovered' : 'Locked'}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 108,
    backgroundColor: BG_CARD,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
    overflow: 'hidden',
  },
  thumbnailWrapper: {
    width: 96,
    height: 96,
    borderTopLeftRadius: RADIUS.card,
    borderBottomLeftRadius: RADIUS.card,
    overflow: 'hidden',
    backgroundColor: '#111927',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111927',
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: SPACING.compact,
    paddingVertical: SPACING.compact,
  },
  commonName: {
    color: TEXT_PRIMARY,
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    marginBottom: 2,
  },
  scientificName: {
    color: ACCENT_GOLD,
    fontSize: FONT_SIZES.body,
    fontStyle: 'italic',
    marginBottom: 6,
  },
  synopsis: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.body,
    lineHeight: 16,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryPill: {
    backgroundColor: '#111927',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  categoryText: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.caption,
    fontWeight: '700',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  statusPillDiscovered: {
    borderColor: ACCENT_GOLD,
    backgroundColor: 'rgba(201,169,110,0.1)',
  },
  statusPillLocked: {
    borderColor: BORDER_DEFAULT,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  statusText: {
    fontSize: FONT_SIZES.smallLabel,
    fontWeight: '700',
    marginLeft: 6,
  },
  statusTextDiscovered: {
    color: ACCENT_GOLD,
  },
  statusTextLocked: {
    color: TEXT_SECONDARY,
  },
});
