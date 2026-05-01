import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity,
  RefreshControl
} from 'react-native';
import api from '../../utils/api';
import theme from '../../constants/theme';
import Card from '../../components/Card';
import Header from '../../components/Header';
import LoadingOverlay from '../../components/LoadingOverlay';
import Icon from '../../components/Icon';

const StatCard = ({ title, value, icon, color }) => (
  <Card style={styles.statCard}>
    <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
      <Icon name={icon} size={20} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{title}</Text>
  </Card>
);

const AgentDashboard = ({ navigation }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/agents/stats');
      if (data.success) {
        setStats(data.data);
      }
    } catch (e) {
      console.error('[STATS] Load failed');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !refreshing) return <LoadingOverlay visible={true} />;

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Agent Dashboard" />
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchStats(); }} />}
      >
        <Text style={styles.greeting}>Welcome Back,</Text>
        <Text style={styles.subGreeting}>Here's how your listings are performing</Text>

        <View style={styles.statsGrid}>
          <StatCard 
            title="Active Listings" 
            value={stats?.activeListings || 0} 
            icon="home" 
            color={theme.COLORS.primary} 
          />
          <StatCard 
            title="Total Views" 
            value={stats?.views?.toLocaleString() || 0} 
            icon="eye" 
            color={theme.COLORS.accent} 
          />
          <StatCard 
            title="Inquiries" 
            value={stats?.inquiries || 0} 
            icon="mail" 
            color={theme.COLORS.success} 
          />
          <StatCard 
            title="Total Revenue" 
            value={`₹${(stats?.revenue || 0).toLocaleString()}`} 
            icon="money" 
            color={theme.COLORS.secondary} 
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>
          <View style={styles.actionGrid}>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => navigation.navigate('Add')}
            >
              <View style={styles.actionIconBox}>
                <Icon name="add" size={24} color={theme.COLORS.primary} />
              </View>
              <Text style={styles.actionLabel}>New Property</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => navigation.navigate('Listings')}
            >
              <View style={[styles.actionIconBox, { backgroundColor: '#F1F5F9' }]}>
                <Icon name="listings" size={24} color={theme.COLORS.textSecondary} />
              </View>
              <Text style={styles.actionLabel}>Manage All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <View style={[styles.actionIconBox, { backgroundColor: '#F1F5F9' }]}>
                <Icon name="star" size={24} color={theme.COLORS.secondary} />
              </View>
              <Text style={styles.actionLabel}>Promote</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Placeholder for Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Inquiries</Text>
          <Card style={styles.emptyActivity}>
            <Text style={styles.emptyText}>All caught up! New inquiries will appear here.</Text>
          </Card>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.COLORS.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  subGreeting: {
    fontSize: 14,
    color: theme.COLORS.textSecondary,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    padding: 16,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIcon: {
    fontSize: 18,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.COLORS.textMuted,
    fontWeight: '600',
    marginTop: 4,
  },
  section: {
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.primary,
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    alignItems: 'center',
    width: '30%',
  },
  actionIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    ...theme.SHADOWS.light,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.COLORS.textSecondary,
  },
  emptyActivity: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: theme.COLORS.textMuted,
    textAlign: 'center',
  }
});

export default AgentDashboard;
