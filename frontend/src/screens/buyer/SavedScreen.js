import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  SafeAreaView, 
  TouchableOpacity,
  Image
} from 'react-native';
import api from '../../utils/api';
import theme from '../../constants/theme';
import LoadingOverlay from '../../components/LoadingOverlay';

const SavedScreen = ({ navigation }) => {
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedProperties = async () => {
    try {
      const response = await api.get('/properties/wishlist');
      setSavedProperties(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchSavedProperties();
    });
    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('PropertyDetails', { id: item._id })}
    >
      <View style={styles.cardContent}>
        <Text style={styles.propertyTitle}>{item.title}</Text>
        <Text style={styles.propertyLocation}>{item.location.address}</Text>
        <Text style={styles.propertyPrice}>₹{item.price.toLocaleString('en-IN')}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={loading} />
      <View style={styles.header}>
        <Text style={styles.title}>Saved Collection</Text>
        <Text style={styles.subtitle}>Your curated luxury shortlist</Text>
      </View>

      <FlatList
        data={savedProperties}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Your collection is empty.</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.COLORS.background,
  },
  header: {
    padding: theme.SIZES.padding,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  subtitle: {
    fontSize: 14,
    color: theme.COLORS.textSecondary,
    marginTop: 4,
  },
  listContent: {
    padding: theme.SIZES.padding,
  },
  card: {
    backgroundColor: theme.COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.COLORS.border,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.text,
  },
  propertyLocation: {
    fontSize: 12,
    color: theme.COLORS.textMuted,
    marginTop: 2,
  },
  propertyPrice: {
    fontSize: 16,
    color: theme.COLORS.secondary,
    fontWeight: '600',
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: theme.COLORS.textMuted,
    fontSize: 16,
  }
});

export default SavedScreen;
