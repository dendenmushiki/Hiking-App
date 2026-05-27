import React, { useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { Species } from '../../store/wildtrackStore';
import { SpeciesCard } from './SpeciesCard';
import { ACCENT_GOLD, BORDER_DEFAULT, BG_CARD, RADIUS } from '../../theme/designTokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SpeciesCarouselProps {
  species: Species[];
  onSpeciesPress: (species: Species) => void;
  discoveredSpecies?: Set<number>;
}

export const SpeciesCarousel: React.FC<SpeciesCarouselProps> = ({
  species,
  onSpeciesPress,
  discoveredSpecies = new Set(),
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const cardWidth = Math.min(260, SCREEN_WIDTH * 0.46);
  const spacing = 12;

  const handleScroll = (event: any) => {
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / (cardWidth + spacing));
    setActiveIndex(index);
  };

  if (species.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + spacing}
        decelerationRate="fast"
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: 16 }]}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {species.map((speciesItem, index) => (
          <View key={speciesItem.id} style={[styles.cardWrapper, { width: cardWidth, marginRight: index === species.length - 1 ? 0 : spacing }]}> 
            <SpeciesCard
              species={speciesItem}
              onPress={() => onSpeciesPress(speciesItem)}
              isDiscovered={discoveredSpecies.has(speciesItem.id)}
              showDiscoveryStatus
            />
          </View>
        ))}
      </ScrollView>

      <View style={styles.pagination}>
        {species.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === activeIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 14,
    backgroundColor: BG_CARD,
    borderRadius: RADIUS.panel,
    borderWidth: 1,
    borderColor: BORDER_DEFAULT,
  },
  scrollContent: {
    alignItems: 'center',
  },
  cardWrapper: {
    justifyContent: 'center',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  dotActive: {
    width: 18,
    height: 8,
    borderRadius: 4,
    backgroundColor: ACCENT_GOLD,
  },
  dotInactive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});
