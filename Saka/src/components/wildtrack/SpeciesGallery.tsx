import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BG_CARD, BORDER_DEFAULT, TEXT_PRIMARY, TEXT_SECONDARY, RADIUS, FONT_SIZES, SPACING } from '../../theme/designTokens';

interface SpeciesGalleryProps {
  images?: string[];
}

export const SpeciesGallery: React.FC<SpeciesGalleryProps> = ({ images = [] }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);

  if (images.length === 0) {
    return (
      <View style={styles.emptyGallery}>
        <Text style={styles.emptyText}>No gallery images available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Image gallery</Text>
        <Text style={styles.counter}>{`${activeIndex + 1} / ${images.length}`}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slider}>
        {images.map((uri, index) => (
          <Pressable key={`${uri}-${index}`} onPress={() => { setActiveIndex(index); setOpen(true); }} style={styles.imageTile}>
            <Image source={{ uri }} style={styles.image} resizeMode="cover" />
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={open} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <Pressable style={styles.closeArea} onPress={() => setOpen(false)} />
          <View style={styles.modalContent}>
            <Image source={{ uri: images[activeIndex] }} style={styles.modalImage} resizeMode="contain" />
            <Text style={styles.modalCaption}>{images[activeIndex]}</Text>
          </View>
        </View>
      </Modal>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.compact,
  },
  title: {
    fontSize: FONT_SIZES.subtitle,
    fontWeight: '800',
    color: TEXT_PRIMARY,
  },
  counter: {
    fontSize: FONT_SIZES.caption,
    color: TEXT_SECONDARY,
  },
  slider: {
    gap: SPACING.compact,
  },
  imageTile: {
    width: 150,
    height: 108,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    backgroundColor: '#111927',
    marginRight: SPACING.compact,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  emptyGallery: {
    backgroundColor: BG_CARD,
    borderRadius: RADIUS.card,
    padding: SPACING.section,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
    alignItems: 'center',
  },
  emptyText: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.body,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeArea: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    width: '92%',
    height: '80%',
    backgroundColor: '#0E1520',
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  modalImage: {
    width: '100%',
    height: '88%',
  },
  modalCaption: {
    color: TEXT_SECONDARY,
    fontSize: FONT_SIZES.caption,
    marginTop: 10,
    paddingHorizontal: SPACING.compact,
    textAlign: 'center',
  },
});
