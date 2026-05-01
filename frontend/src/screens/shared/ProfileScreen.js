import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity, 
  Switch,
  Alert 
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { useAuth } from '../../context/AuthContext';
import theme from '../../constants/theme';
import Header from '../../components/Header';
import Card from '../../components/Card';

import Icon from '../../components/Icon';

const SettingsItem = ({ label, icon, value, onPress, isSwitch, onValueChange, showArrow = true }) => (
  <TouchableOpacity 
    style={styles.settingsItem} 
    onPress={onPress} 
    disabled={isSwitch}
    activeOpacity={0.7}
  >
    <View style={styles.settingsLeft}>
      <Icon name={icon} size={20} color={theme.COLORS.textSecondary} />
      <Text style={styles.settingsLabel}>{label}</Text>
    </View>
    <View style={styles.settingsRight}>
      {isSwitch ? (
        <Switch 
          value={value} 
          onValueChange={onValueChange} 
          trackColor={{ true: theme.COLORS.primary }}
        />
      ) : (
        <>
          {value && <Text style={styles.settingsValue}>{value}</Text>}
          {showArrow && <Icon name="arrow-right" size={16} color={theme.COLORS.textMuted} />}
        </>
      )}
    </View>
  </TouchableOpacity>
);

const ProfileScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out of UrbanSpace?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="My Profile" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* User Header */}
        <View style={styles.userHeader}>
          <FastImage 
            source={{ uri: user?.avatar?.url || 'https://via.placeholder.com/150' }} 
            style={styles.avatar} 
          />
          <Text style={styles.name}>{user?.name}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
          </View>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <Card style={styles.settingsCard} noPadding>
            <SettingsItem label="Personal Information" icon="user" onPress={() => {}} />
            <SettingsItem label="Notifications" icon="bell" onPress={() => {}} />
            <SettingsItem label="Language" icon="globe" value="English" onPress={() => {}} />
          </Card>
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security & Privacy</Text>
          <Card style={styles.settingsCard} noPadding>
            <SettingsItem label="Change Password" icon="key" onPress={() => {}} />
            <SettingsItem label="Privacy Policy" icon="policy" onPress={() => {}} />
          </Card>
        </View>

        {/* Agent/Admin Specific Info */}
        {user?.role === 'Agent' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Agent Profile</Text>
            <Card style={styles.settingsCard} noPadding>
              <SettingsItem 
                label="Verification Status" 
                icon="check" 
                value={user?.isVerified ? 'Verified' : 'Pending'} 
                showArrow={false} 
              />
              <SettingsItem label="RERA Number" icon="listings" value={user?.agentProfile?.reraNumber} showArrow={false} />
            </Card>
          </View>
        )}

        {/* Actions */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
          <Text style={styles.version}>UrbanSpace v1.0.0 (Stable)</Text>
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
    paddingBottom: 40,
  },
  userHeader: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: theme.COLORS.surface,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: theme.COLORS.primary,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  roleBadge: {
    backgroundColor: theme.COLORS.surfaceVariant,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '800',
    color: theme.COLORS.textSecondary,
    letterSpacing: 1,
  },
  email: {
    fontSize: 14,
    color: theme.COLORS.textMuted,
    marginTop: 8,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 4,
  },
  settingsCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: theme.COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.COLORS.divider,
  },
  settingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  settingsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.COLORS.text,
  },
  settingsRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsValue: {
    fontSize: 14,
    color: theme.COLORS.textMuted,
    marginRight: 8,
  },
  arrow: {
    fontSize: 18,
    color: theme.COLORS.textMuted,
  },
  logoutBtn: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  logoutText: {
    color: theme.COLORS.error,
    fontSize: 16,
    fontWeight: '700',
  },
  version: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 12,
    color: theme.COLORS.textMuted,
  }
});

export default ProfileScreen;
