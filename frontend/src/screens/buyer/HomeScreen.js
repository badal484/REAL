import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  FlatList,
  Platform,
  ActivityIndicator
} from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { useProperties } from '../../context/PropertyContext';
import theme from '../../constants/theme';
import PropertyCard from '../../components/PropertyCard';
import Input from '../../components/Input';
import Icon from '../../components/Icon';

const CATEGORIES = [
  { id: '1', name: 'Apartment' },
  { id: '2', name: 'Villa' },
  { id: '3', name: 'Plot' },
  { id: '4', name: 'PG' },
  { id: '5', name: 'Commercial' },
];

const HomeScreen = ({ navigation }) => {
  const { nearby, fetchNearby, loading } = useProperties();
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    // Get Current Location and Fetch Properties
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 });
        fetchNearby({ latitude, longitude });
      },
      (error) => {
        console.warn('[LOCATION] Error:', error);
        // Fallback to a default location (e.g., Mumbai)
        const fallback = { latitude: 19.0760, longitude: 72.8777 };
        setUserLocation({ ...fallback, latitudeDelta: 0.05, longitudeDelta: 0.05 });
        fetchNearby(fallback);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
    );
  }, []);

  const featuredProperties = nearby.filter(p => p.isFeatured);

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity 
        style={styles.searchBar} 
        activeOpacity={0.9}
        onPress={() => navigation.navigate('Search')}
      >
        <Text style={styles.searchPlaceholder}>Search "Mumbai", "2 BHK Villa"...</Text>
      </TouchableOpacity>
      
      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity 
              key={cat.id} 
              style={styles.categoryItem}
              onPress={() => navigation.navigate('Search', { type: cat.name })}
            >
              <View style={styles.categoryIconBg}>
                <Icon name={cat.name} size={28} color={theme.COLORS.primary} />
              </View>
              <Text style={styles.categoryText}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );

  const renderListView = () => (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {renderHeader()}

      {/* Featured Section */}
      {featuredProperties.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Properties</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Search')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            data={featuredProperties}
            keyExtractor={item => item._id}
            renderItem={({ item }) => (
              <PropertyCard 
                property={item} 
                horizontal 
                onPress={() => navigation.navigate('PropertyDetails', { id: item._id })}
              />
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredList}
          />
        </View>
      )}

      {/* Nearby Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby You</Text>
          <TouchableOpacity onPress={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}>
            <Text style={styles.mapToggle}>{viewMode === 'list' ? 'Show Map' : 'Show List'}</Text>
          </TouchableOpacity>
        </View>
        
        {loading ? (
          <ActivityIndicator size="large" color={theme.COLORS.primary} style={{ marginTop: 40 }} />
        ) : nearby.length > 0 ? (
          nearby.map(item => (
            <PropertyCard 
              key={item._id} 
              property={item} 
              onPress={() => navigation.navigate('PropertyDetails', { id: item._id })}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No luxury properties found in your area.</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Search')}>
              <Text style={styles.emptyLink}>Try searching in other cities</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderMapView = () => (
    <View style={styles.mapContainer}>
      <MapView
        style={styles.map}
        initialRegion={userLocation}
        mapType={Platform.OS === 'android' ? 'none' : 'standard'} // 'none' to allow OSM UrlTile on Android
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />
        {nearby.map(p => (
          <Marker
            key={p._id}
            coordinate={{ 
              latitude: p.location.coordinates[1], 
              longitude: p.location.coordinates[0] 
            }}
            title={p.title}
            description={`₹${p.price.toLocaleString()}`}
            onCalloutPress={() => navigation.navigate('PropertyDetails', { id: p._id })}
          />
        ))}
      </MapView>
      <TouchableOpacity 
        style={styles.mapCloseBtn} 
        onPress={() => setViewMode('list')}
      >
        <Text style={styles.mapCloseText}>Close Map</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {viewMode === 'list' ? renderListView() : renderMapView()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.COLORS.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    padding: theme.SIZES.padding,
    backgroundColor: theme.COLORS.surface,
  },
  searchBar: {
    height: 52,
    backgroundColor: theme.COLORS.surfaceVariant,
    borderRadius: theme.SIZES.radius,
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchPlaceholder: {
    color: theme.COLORS.textMuted,
    fontSize: 15,
  },
  categoryContainer: {
    flexDirection: 'row',
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 24,
  },
  categoryIconBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.COLORS.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.COLORS.text,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: theme.SIZES.padding,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.secondary,
  },
  mapToggle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.COLORS.accent,
  },
  featuredList: {
    paddingRight: 20,
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapCloseBtn: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: theme.COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
    ...theme.SHADOWS.dark,
  },
  mapCloseText: {
    color: theme.COLORS.textLight,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: theme.COLORS.textSecondary,
    fontSize: 16,
    marginBottom: 8,
  },
  emptyLink: {
    color: theme.COLORS.secondary,
    fontWeight: '700',
    fontSize: 14,
    textDecorationLine: 'underline',
  }
});

export default HomeScreen;
