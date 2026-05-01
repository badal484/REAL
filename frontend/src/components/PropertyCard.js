import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity 
} from 'react-native';
import FastImage from 'react-native-fast-image';
import theme from '../constants/theme';
import Card from './Card';
import Icon from './Icon';

/**
 * Premium Property Card Component
 */

const PropertyCard = ({ property, onPress, horizontal = false, onSave }) => {
  const { 
    title, 
    price, 
    locality, 
    city, 
    bhk, 
    propertyType, 
    images, 
    isFeatured 
  } = property;

  const mainImage = images[0]?.url || 'https://via.placeholder.com/400x300?text=No+Image';

  // Format price in Indian style (simplified)
  const formatPrice = (p) => {
    if (p >= 10000000) return `₹${(p / 10000000).toFixed(2)} Cr`;
    if (p >= 100000) return `₹${(p / 100000).toFixed(2)} L`;
    return `₹${p.toLocaleString('en-IN')}`;
  };

  if (horizontal) {
    return (
      <Card 
        onPress={onPress} 
        noPadding 
        style={styles.horizontalCard}
      >
        <FastImage
          source={{ uri: mainImage, priority: FastImage.priority.high }}
          style={styles.horizontalImage}
          resizeMode={FastImage.resizeMode.cover}
        >
          {isFeatured && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>FEATURED</Text>
            </View>
          )}
        </FastImage>
        <View style={styles.horizontalInfo}>
          <Text style={styles.price}>{formatPrice(price)}</Text>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <Text style={styles.location} numberOfLines={1}>{locality}, {city}</Text>
          <View style={styles.tags}>
            <View style={styles.tag}><Text style={styles.tagText}>{bhk} BHK</Text></View>
            <View style={styles.tag}><Text style={styles.tagText}>{propertyType}</Text></View>
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card 
      onPress={onPress} 
      noPadding 
      style={styles.verticalCard}
    >
      <FastImage
        source={{ uri: mainImage }}
        style={styles.verticalImage}
        resizeMode={FastImage.resizeMode.cover}
      >
        <View style={styles.topRow}>
          {isFeatured ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>FEATURED</Text>
            </View>
          ) : <View />}
          <TouchableOpacity 
            onPress={onSave} 
            style={styles.saveBtn}
            activeOpacity={0.7}
          >
            <Icon name="heart" size={18} />
          </TouchableOpacity>
        </View>
      </FastImage>
      <View style={styles.verticalInfo}>
        <View style={styles.priceRow}>
          <Text style={styles.vPrice}>{formatPrice(price)}</Text>
          <Text style={styles.vType}>{propertyType}</Text>
        </View>
        <Text style={styles.vTitle} numberOfLines={1}>{title}</Text>
        <Text style={styles.vLocation} numberOfLines={1}>{locality}, {city}</Text>
        <View style={styles.vFooter}>
          <Text style={styles.vDetail}>{bhk} BHK • Apartment</Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  // Horizontal Styles
  horizontalCard: {
    width: 280,
    marginRight: 16,
    overflow: 'hidden',
  },
  horizontalImage: {
    height: 160,
    width: '100%',
  },
  horizontalInfo: {
    padding: 12,
  },
  
  // Vertical Styles
  verticalCard: {
    width: '100%',
    marginBottom: 20,
    overflow: 'hidden',
  },
  verticalImage: {
    height: 220,
    width: '100%',
  },
  verticalInfo: {
    padding: 16,
  },

  // Common Elements
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: theme.COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: theme.COLORS.textLight,
    fontSize: 10,
    fontWeight: '800',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
  },
  saveBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.COLORS.glass,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveIcon: {
    fontSize: 18,
    color: theme.COLORS.primary,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.primary,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.text,
    marginTop: 4,
  },
  location: {
    fontSize: 12,
    color: theme.COLORS.textSecondary,
    marginTop: 2,
  },
  tags: {
    flexDirection: 'row',
    marginTop: 8,
  },
  tag: {
    backgroundColor: theme.COLORS.surfaceVariant,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.COLORS.textSecondary,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  vType: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.COLORS.secondary,
    textTransform: 'uppercase',
  },
  vTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.COLORS.text,
    marginTop: 4,
  },
  vLocation: {
    fontSize: 14,
    color: theme.COLORS.textSecondary,
    marginTop: 2,
  },
  vFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.COLORS.divider,
  },
  vDetail: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.COLORS.textMuted,
  }
});

export default PropertyCard;
