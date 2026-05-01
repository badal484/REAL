import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../utils/api';
import theme from '../../constants/theme';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingOverlay from '../../components/LoadingOverlay';

const schema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d{6}$/, 'Must be numeric'),
});

const VerifyOTPScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const { email } = route.params;

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(timer - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { otp: '' }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/verify-otp', {
        email,
        otp: data.otp
      });
      if (response.data.success) {
        Alert.alert(
          'Success', 
          'Account verified successfully! You can now log in.',
          [{ text: 'Login', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (error) {
      let msg = error.response?.data?.message || 'Verification failed.';
      
      if (error.response?.data?.errors) {
        const detail = error.response.data.errors.map(e => e.message).join('\n');
        msg = `${msg}\n\n${detail}`;
      }
      
      Alert.alert('Verification Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    setResending(true);
    try {
      await api.post('/auth/resend-otp', { email });
      setTimer(60);
      Alert.alert('Success', 'New OTP has been sent to your email.');
    } catch (error) {
      Alert.alert('Error', 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={loading || resending} message={resending ? "Sending OTP..." : "Verifying..."} />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Account Verification</Text>
            <Text style={styles.subtitle}>Enter the 6-digit code sent to {email}</Text>
          </View>

          <View style={styles.form}>
            <Controller
              control={control}
              name="otp"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="OTP Code"
                  placeholder="123456"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.otp?.message}
                  keyboardType="number-pad"
                  maxLength={6}
                />
              )}
            />

            <Button 
              title="Verify Account" 
              onPress={handleSubmit(onSubmit)}
              style={styles.button}
            />

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn't receive the code? </Text>
              {timer > 0 ? (
                <Text style={styles.timerText}>Resend in {timer}s</Text>
              ) : (
                <TouchableOpacity onPress={onResend}>
                  <Text style={styles.linkText}>Resend OTP</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.SIZES.padding,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.COLORS.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.COLORS.textSecondary,
    lineHeight: 24,
  },
  form: {
    width: '100%',
  },
  button: {
    marginTop: 20,
    marginBottom: 30,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    color: theme.COLORS.textSecondary,
    fontSize: 14,
  },
  timerText: {
    color: theme.COLORS.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  linkText: {
    color: theme.COLORS.secondary,
    fontWeight: '700',
    fontSize: 14,
  },
});

export default VerifyOTPScreen;
