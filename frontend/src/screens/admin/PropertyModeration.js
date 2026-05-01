import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  SafeAreaView, 
  Alert,
  TouchableOpacity 
} from 'react-native';
import FastImage from 'react-native-fast-image';
import api from '../../utils/api';
import theme from '../../constants/theme';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Button from '../../components/Button';
import LoadingOverlay from '../../components/LoadingOverlay';
import EmptyState from '../../components/EmptyState';

const PropertyModeration = ({ navigation }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const { data } = await api.get('/admin/properties?status=pending');
      if (data.success) {
        setProperties(data.data);
      }
    } catch (e) {
      console.error('[ADMIN] Fetch failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, status) => {
    const actionText = status === 'approved' ? 'Approve' : 'Reject';
    
    Alert.alert(
      `${actionText} Property?`,
      `Are you sure you want to ${status} this listing?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: actionText, 
          style: status === 'rejected' ? 'destructive' : 'default',
          onPress: async () => {
            setActionLoading(true);
            try {
              const endpoint = status === 'approved' 
                ? `/admin/properties/${id}/approve` 
                : `/admin/properties/${id}/reject`;
              
              const { data } = await api.put(endpoint, status === 'rejected' ? { rejectionReason: 'Policy violation' } : {});
              
              if (data.success) {
                setProperties(properties.filter(p => p._id !== id));
                Alert.alert('Success', `Property ${status} successfully.`);
              }
            } catch (e) {
              Alert.alert('Error', 'Action failed. Please try again.');
            } finally {
              setActionLoading(false);
            }
          }
        }
      ]
    );
  };

  if (loading) return <LoadingOverlay visible={true} message="Loading Pending Reviews..." />;

  return (
    <SafeAreaView style={styles.container}>
      <Header showBack title="Moderation Queue" />
      <LoadingOverlay visible={actionLoading} message="Updating Status..." />
      
      <FlatList
        data={properties}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState 
            title="Queue is Clear" 
            description="No properties are currently awaiting moderation. Great job!"
          />
        }
        renderItem={({ item }) => (
          <Card style={styles.propCard} noPadding>
            <TouchableOpacity 
              activeOpacity={0.9} 
              onPress={() => navigation.navigate('PropertyDetails', { id: item._id })}
            >
              <FastImage source={{ uri: item.images[0]?.url }} style={styles.img} />
            </TouchableOpacity>
            
            <View style={styles.info}>
              <Text style={styles.price}>₹{item.price.toLocaleString()}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.agent}>By: {item.agentId?.name} ({item.agentId?.agentProfile?.agencyName})</Text>
              
              <View style={styles.actions}>
                <Button 
                  title="Reject" 
                  variant="outline" 
                  style={styles.rejectBtn} 
                  textStyle={{ color: theme.COLORS.error }}
                  onPress={() => handleAction(item._id, 'rejected')}
                />
                <Button 
                  title="Approve" 
                  style={styles.approveBtn} 
                  onPress={() => handleAction(item._id, 'approved')}
                />
              </View>
            </View>
          </Card>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.COLORS.background,
  },
  list: {
    padding: 20,
    flexGrow: 1,
  },
  propCard: {
    overflow: 'hidden',
    marginBottom: 20,
  },
  img: {
    width: '100%',
    height: 180,
  },
  info: {
    padding: 16,
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.COLORS.text,
    marginTop: 4,
  },
  agent: {
    fontSize: 12,
    color: theme.COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
  },
  rejectBtn: {
    flex: 1,
    height: 44,
    marginRight: 8,
    borderColor: theme.COLORS.error,
  },
  approveBtn: {
    flex: 1,
    height: 44,
    backgroundColor: theme.COLORS.success,
  }
});

export default PropertyModeration;
