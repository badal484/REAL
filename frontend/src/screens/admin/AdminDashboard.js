import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import api from '../../utils/api';
import theme from '../../constants/theme';
import Icon from '../../components/Icon';
import Header from '../../components/Header';
import Card from '../../components/Card';

const { width } = Dimensions.get('window');

const AdminDashboard = ({ navigation }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      if (data.success) {
        setStats(data.data);
      }
    } catch (e) {
      console.error('[ADMIN] Stats failed');
    } finally {
      setLoading(false);
    }
  };

  const chartConfig = {
    backgroundColor: theme.COLORS.surface,
    backgroundGradientFrom: theme.COLORS.surface,
    backgroundGradientTo: theme.COLORS.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(15, 23, 42, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: { r: "6", strokeWidth: "2", stroke: theme.COLORS.accent }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={theme.COLORS.primary} /></View>;

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Admin Command Center" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* System Health */}
        <View style={styles.statsGrid}>
          <Card style={styles.statBox}>
            <Text style={styles.statVal}>{stats?.totalUsers || 0}</Text>
            <Text style={styles.statLab}>Total Users</Text>
          </Card>
          <Card style={styles.statBox}>
            <Text style={[styles.statVal, { color: theme.COLORS.secondary }]}>{stats?.pendingProperties || 0}</Text>
            <Text style={styles.statLab}>Pending Review</Text>
          </Card>
          <Card style={styles.statBox}>
            <Text style={[styles.statVal, { color: theme.COLORS.success }]}>{stats?.activeAgents || 0}</Text>
            <Text style={styles.statLab}>Active Agents</Text>
          </Card>
          <Card style={styles.statBox}>
            <Text style={styles.statVal}>₹{((stats?.totalRevenue || 0)/1000).toFixed(1)}k</Text>
            <Text style={styles.statLab}>Revenue</Text>
          </Card>
        </View>

        {/* Growth Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Property Growth</Text>
          <LineChart
            data={{
              labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
              datasets: [{ data: stats?.growthData || [20, 45, 28, 80, 99, 43] }]
            }}
            width={width - 40}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </View>

        {/* Quick Access */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Management Tasks</Text>
          <TouchableOpacity 
            style={styles.taskBtn} 
            onPress={() => navigation.navigate('Review')}
          >
            <View style={styles.taskInfo}>
              <Icon name="listings" size={24} color={theme.COLORS.primary} />
              <View style={{ marginLeft: 16 }}>
                <Text style={styles.taskTitle}>Property Moderation</Text>
                <Text style={styles.taskDesc}>{stats?.pendingProperties || 0} listings awaiting approval</Text>
              </View>
            </View>
            <Icon name="arrow-right" size={20} color={theme.COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.taskBtn} onPress={() => navigation.navigate('Agents')}>
            <View style={styles.taskInfo}>
              <Icon name="shield" size={24} color={theme.COLORS.secondary} />
              <View style={{ marginLeft: 16 }}>
                <Text style={styles.taskTitle}>Agent Verification</Text>
                <Text style={styles.taskDesc}>Verify RERA & Government IDs</Text>
              </View>
            </View>
            <Icon name="arrow-right" size={20} color={theme.COLORS.textMuted} />
          </TouchableOpacity>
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
  center: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  scrollContent: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statBox: {
    width: '48%',
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  statLab: {
    fontSize: 12,
    color: theme.COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.COLORS.primary,
    marginBottom: 16,
  },
  chart: {
    borderRadius: 16,
    marginVertical: 8,
  },
  taskBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    ...theme.SHADOWS.light,
  },
  taskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.COLORS.text,
  },
  taskDesc: {
    fontSize: 12,
    color: theme.COLORS.textSecondary,
    marginTop: 2,
  },
  taskArrow: {
    fontSize: 20,
    color: theme.COLORS.textMuted,
  }
});

export default AdminDashboard;
