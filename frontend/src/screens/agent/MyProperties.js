import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  SafeAreaView, 
  TouchableOpacity,
  Alert
} from 'react-native';
import api from '../../utils/api';
import theme from '../../constants/theme';
import LoadingOverlay from '../../components/LoadingOverlay';

const MyProperties = ({ navigation }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyProperties = async () => {
    try {
      const response = await api.get('/properties/agent/me');
      setProperties(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProperties();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('PropertyDetails', { id: item._id })}
    >
      <View style={styles.cardContent}>
        <Text style={styles.propertyTitle}>{item.title}</Text>
        <Text style={styles.propertyPrice}>₹{item.price.toLocaleString('en-IN')}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.isVerified ? '#E8F5E9' : '#FFF3E0' }]}>
          <Text style={[styles.statusText, { color: item.isVerified ? '#2E7D32' : '#EF6C00' }]}>
            {item.isVerified ? 'Verified' : 'Pending Review'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={loading} />
      <View style={styles.header}>
        <Text style={styles.title}>My Listings</Text>
        <Text style={styles.subtitle}>Manage your property portfolio</Text>
      </View>

      <FlatList
        data={properties}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>You haven't listed any properties yet.</Text>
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
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.text,
  },
  propertyPrice: {
    fontSize: 16,
    color: theme.COLORS.secondary,
    fontWeight: '600',
    marginTop: 4,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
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

export default MyProperties;
