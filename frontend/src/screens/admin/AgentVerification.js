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

const AgentVerification = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingAgents = async () => {
    try {
      const response = await api.get('/admin/agents/applications?status=pending');
      setAgents(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingAgents();
  }, []);

  const handleVerify = async (id, status) => {
    try {
      const endpoint = status 
        ? `/admin/agents/${id}/verify` 
        : `/admin/agents/${id}/reject`;
      
      await api.put(endpoint, !status ? { reason: 'Incomplete documentation' } : {});
      Alert.alert('Success', `Agent ${status ? 'Verified' : 'Rejected'}`);
      fetchPendingAgents();
    } catch (error) {
      Alert.alert('Error', 'Failed to update agent status');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.agentName}>{item.fullName}</Text>
        <Text style={styles.agentEmail}>{item.email}</Text>
        <Text style={styles.agentPhone}>{item.phone}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.verifyButton]}
          onPress={() => handleVerify(item._id, true)}
        >
          <Text style={styles.buttonText}>Verify</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.rejectButton]}
          onPress={() => handleVerify(item._id, false)}
        >
          <Text style={styles.buttonText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={loading} />
      <View style={styles.header}>
        <Text style={styles.title}>Agent Verifications</Text>
        <Text style={styles.subtitle}>Review new agent registrations</Text>
      </View>

      <FlatList
        data={agents}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No pending verifications.</Text>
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
  cardInfo: {
    marginBottom: 16,
  },
  agentName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.text,
  },
  agentEmail: {
    fontSize: 14,
    color: theme.COLORS.textSecondary,
    marginTop: 2,
  },
  agentPhone: {
    fontSize: 14,
    color: theme.COLORS.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 0.48,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyButton: {
    backgroundColor: '#2E7D32',
  },
  rejectButton: {
    backgroundColor: theme.COLORS.error,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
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

export default AgentVerification;
