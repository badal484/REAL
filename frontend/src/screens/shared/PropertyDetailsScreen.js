import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity, 
  Dimensions,
  Share,
  Alert,
  Linking
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { useAuth } from '../../context/AuthContext';
import { useProperties } from '../../context/PropertyContext';
import api from '../../utils/api';
import theme from '../../constants/theme';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Icon from '../../components/Icon';
import LoadingOverlay from '../../components/LoadingOverlay';

const { width } = Dimensions.get('window');

const PropertyDetailsScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const { user } = useAuth();
  const { toggleSave, saved } = useProperties();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  const isSaved = saved.some(p => p._id === id);

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/properties/${id}`);
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load property details.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this property: ${data.property.title} for ${data.property.price} in ${data.property.city}`,
        url: `${process.env.CLIENT_URL}/property/${id}`
      });
    } catch (e) {}
  };

  const handleCall = () => {
    const phone = data.property.agentId.phone;
    Linking.openURL(`tel:${phone}`);
  };

  if (!data) return <LoadingOverlay visible={loading} />;

  const { property, similarProperties } = data;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 1. Image Carousel */}
        <View style={styles.carouselContainer}>
          <ScrollView 
            horizontal 
            pagingEnabled 
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const slide = Math.ceil(e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width);
              if (slide !== activeImage) setActiveImage(slide);
            }}
          >
            {property.images.map((img, idx) => (
              <FastImage 
                key={idx} 
                source={{ uri: img.url }} 
                style={styles.mainImage} 
              />
            ))}
          </ScrollView>
          <View style={styles.carouselIndicator}>
            <Text style={styles.indicatorText}>{activeImage + 1} / {property.images.length}</Text>
          </View>
          
          {/* Header Overlays */}
          <View style={styles.overlayHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <Icon name="back" size={20} />
            </TouchableOpacity>
            <View style={styles.headerRight}>
              <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
                <Icon name="share" size={20} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => toggleSave(property)} style={styles.iconBtn}>
                <Icon name="heart" size={20} color={isSaved ? theme.COLORS.error : theme.COLORS.primary} filled={isSaved} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* 2. Basic Info */}
        <View style={styles.infoSection}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{property.price.toLocaleString('en-IN')}</Text>
            {property.isFeatured && <View style={styles.featuredBadge}><Text style={styles.featuredText}>FEATURED</Text></View>}
          </View>
          <Text style={styles.title}>{property.title}</Text>
          <Text style={styles.location}>{property.locality}, {property.city}</Text>

          <View style={styles.specsContainer}>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>BHK</Text>
              <Text style={styles.specValue}>{property.bhk}</Text>
            </View>
            <View style={styles.specDivider} />
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>AREA</Text>
              <Text style={styles.specValue}>{property.totalArea} sqft</Text>
            </View>
            <View style={styles.specDivider} />
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>TYPE</Text>
              <Text style={styles.specValue}>{property.propertyType}</Text>
            </View>
          </View>
        </View>

        {/* 3. Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.description}>{property.description}</Text>
        </View>

        {/* 4. Amenities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {property.amenities.map((item, idx) => (
              <View key={idx} style={styles.amenityItem}>
                <Text style={styles.amenityDot}>•</Text>
                <Text style={styles.amenityText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 5. Agent Card */}
        <View style={styles.section}>
          <Card style={styles.agentCard}>
            <View style={styles.agentInfo}>
              <FastImage 
                source={{ uri: property.agentId.avatar?.url || 'https://via.placeholder.com/100' }} 
                style={styles.agentAvatar} 
              />
              <View style={styles.agentMeta}>
                <Text style={styles.agentName}>{property.agentId.name}</Text>
                <Text style={styles.agentRole}>Professional Agent • {property.agentId.agentProfile.agencyName}</Text>
              </View>
            </View>
            <View style={styles.agentActions}>
              <Button 
                title="Call Agent" 
                variant="outline" 
                style={styles.agentBtn} 
                onPress={handleCall}
              />
              <Button 
                title="WhatsApp" 
                variant="outline" 
                style={styles.agentBtn} 
                onPress={() => Linking.openURL(`whatsapp://send?phone=${property.agentId.phone}`)}
              />
            </View>
          </Card>
        </View>

        {/* 6. Similar Properties */}
        {similarProperties.length > 0 && (
          <View style={[styles.section, { marginBottom: 100 }]}>
            <Text style={styles.sectionTitle}>Similar Properties</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {similarProperties.map(p => (
                <TouchableOpacity 
                  key={p._id} 
                  style={styles.similarCard}
                  onPress={() => navigation.push('PropertyDetails', { id: p._id })}
                >
                  <FastImage source={{ uri: p.images[0]?.url }} style={styles.similarImg} />
                  <Text style={styles.similarPrice}>₹{p.price.toLocaleString('en-IN')}</Text>
                  <Text style={styles.similarLoc} numberOfLines={1}>{p.locality}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* 7. Sticky Bottom Actions */}
      <View style={styles.bottomBar}>
        <View style={styles.utilityBtns}>
          {property.vrImageUrl && (
            <TouchableOpacity 
              style={styles.utilBtn} 
              onPress={() => navigation.navigate('VRViewer', { url: property.vrImageUrl })}
            >
              <Icon name="vr" size={24} color={theme.COLORS.textSecondary} />
              <Text style={styles.utilText}>VR Tour</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={styles.utilBtn}
            onPress={() => navigation.navigate('EMICalculator', { price: property.price })}
          >
            <Icon name="calculator" size={24} color={theme.COLORS.textSecondary} />
            <Text style={styles.utilText}>EMI</Text>
          </TouchableOpacity>
        </View>
        <Button 
          title="Send Inquiry" 
          style={styles.inquireBtn}
          onPress={() => {
            if (user?.role !== 'Buyer') {
              Alert.alert('Restricted', 'Only buyers can send inquiries.');
              return;
            }
            // Navigate to Inquiry modal/screen or show sheet
            Alert.alert('Inquiry', 'Lead generation system initiated.');
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.COLORS.background,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  carouselContainer: {
    height: 350,
    position: 'relative',
  },
  mainImage: {
    width: width,
    height: 350,
  },
  carouselIndicator: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  indicatorText: {
    color: theme.COLORS.textLight,
    fontSize: 12,
    fontWeight: '700',
  },
  overlayHeader: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerRight: {
    flexDirection: 'row',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    ...theme.SHADOWS.medium,
  },
  iconText: {
    fontSize: 20,
    color: theme.COLORS.primary,
  },
  infoSection: {
    padding: 20,
    backgroundColor: theme.COLORS.surface,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  featuredBadge: {
    backgroundColor: theme.COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  featuredText: {
    color: theme.COLORS.textLight,
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.COLORS.text,
    marginTop: 8,
  },
  location: {
    fontSize: 16,
    color: theme.COLORS.textSecondary,
    marginTop: 4,
  },
  specsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.COLORS.surfaceVariant,
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    alignItems: 'center',
  },
  specItem: {
    flex: 1,
    alignItems: 'center',
  },
  specLabel: {
    fontSize: 10,
    color: theme.COLORS.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  specValue: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.COLORS.primary,
    marginTop: 4,
  },
  specDivider: {
    width: 1,
    height: 30,
    backgroundColor: theme.COLORS.border,
  },
  section: {
    padding: 20,
    marginTop: 8,
    backgroundColor: theme.COLORS.surface,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.primary,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: theme.COLORS.textSecondary,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityItem: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  amenityDot: {
    fontSize: 20,
    color: theme.COLORS.secondary,
    marginRight: 8,
  },
  amenityText: {
    fontSize: 14,
    color: theme.COLORS.text,
  },
  agentCard: {
    padding: 16,
  },
  agentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  agentAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  agentMeta: {
    marginLeft: 16,
    flex: 1,
  },
  agentName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.text,
  },
  agentRole: {
    fontSize: 12,
    color: theme.COLORS.textSecondary,
    marginTop: 2,
  },
  agentActions: {
    flexDirection: 'row',
    marginTop: 16,
  },
  agentBtn: {
    flex: 1,
    height: 44,
    marginHorizontal: 4,
  },
  similarCard: {
    width: 160,
    marginRight: 16,
  },
  similarImg: {
    width: 160,
    height: 100,
    borderRadius: 12,
  },
  similarPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.COLORS.primary,
    marginTop: 8,
  },
  similarLoc: {
    fontSize: 12,
    color: theme.COLORS.textSecondary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.COLORS.surface,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.COLORS.border,
    ...theme.SHADOWS.dark,
  },
  utilityBtns: {
    flexDirection: 'row',
    marginRight: 16,
  },
  utilBtn: {
    alignItems: 'center',
    marginRight: 20,
  },
  utilIcon: {
    fontSize: 24,
  },
  utilText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.COLORS.textSecondary,
    marginTop: 4,
  },
  inquireBtn: {
    flex: 1,
  }
});

export default PropertyDetailsScreen;
