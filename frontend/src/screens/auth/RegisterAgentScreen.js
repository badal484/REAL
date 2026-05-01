import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { launchImageLibrary } from 'react-native-image-picker';
import { agentRegisterSchema } from '../../validators/schemas';
import api from '../../utils/api';
import theme from '../../constants/theme';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingOverlay from '../../components/LoadingOverlay';
import Header from '../../components/Header';

const RegisterAgentScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [govId, setGovId] = useState(null);

  const { control, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(agentRegisterSchema),
    defaultValues: { 
      name: '', email: '', phone: '', password: '', confirmPassword: '',
      reraNumber: '', agencyName: '', experience: '0', operatingCities: [], bio: ''
    }
  });

  const handlePickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
    });

    if (result.assets && result.assets[0]) {
      setGovId(result.assets[0]);
    }
  };

  const onSubmit = async (data) => {
    if (!govId) {
      Alert.alert('Required', 'Please upload your Government ID for verification.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append basic fields
      Object.keys(data).forEach(key => {
        if (key === 'operatingCities') {
          data[key].forEach(city => formData.append('operatingCities', city));
        } else {
          formData.append(key, data[key]);
        }
      });

      // Append Image
      formData.append('govIdImage', {
        uri: Platform.OS === 'ios' ? govId.uri.replace('file://', '') : govId.uri,
        type: govId.type,
        name: govId.fileName || 'govid.jpg',
      });

      const response = await api.post('/auth/register-agent', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        navigation.navigate('VerifyOTP', { email: data.email });
      }
    } catch (error) {
      let msg = error.response?.data?.message || 'Agent registration failed.';
      
      // If there are specific validation errors, show them
      if (error.response?.data?.errors) {
        const detail = error.response.data.errors.map(e => e.message).join('\n');
        msg = `${msg}\n\n${detail}`;
      }
      
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header showBack title="Agent Registration" />
      <LoadingOverlay visible={loading} message="Submitting Application..." />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Partner with Us</Text>
            <Text style={styles.subtitle}>Fill in your professional details to get started</Text>
          </View>

          <View style={styles.form}>
            {/* Standard Fields */}
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, value } }) => (
                <Input label="Full Name" placeholder="John Agent" onChangeText={onChange} value={value} error={errors.name?.message} />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input label="Email Address" placeholder="agent@agency.com" onChangeText={onChange} value={value} error={errors.email?.message} keyboardType="email-address" autoCapitalize="none" />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, value } }) => (
                <Input label="Mobile Number" placeholder="9876543210" onChangeText={onChange} value={value} error={errors.phone?.message} keyboardType="phone-pad" maxLength={10} />
              )}
            />

            {/* Professional Fields */}
            <Controller
              control={control}
              name="reraNumber"
              render={({ field: { onChange, value } }) => (
                <Input label="RERA Number" placeholder="MH/RERA/123456" onChangeText={onChange} value={value} error={errors.reraNumber?.message} />
              )}
            />

            <Controller
              control={control}
              name="agencyName"
              render={({ field: { onChange, value } }) => (
                <Input label="Agency Name" placeholder="Urban Properties Pvt Ltd" onChangeText={onChange} value={value} error={errors.agencyName?.message} />
              )}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="experience"
                  render={({ field: { onChange, value } }) => (
                    <Input label="Exp (Years)" placeholder="5" onChangeText={onChange} value={value} error={errors.experience?.message} keyboardType="numeric" />
                  )}
                />
              </View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 2 }}>
                 <Controller
                  control={control}
                  name="operatingCities"
                  render={({ field: { onChange, value } }) => (
                    <Input 
                      label="Cities (Comma separated)" 
                      placeholder="Mumbai, Pune" 
                      onChangeText={(val) => onChange(val.split(',').map(s => s.trim()).filter(s => s))} 
                      value={value.join(', ')} 
                      error={errors.operatingCities?.message} 
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="bio"
              render={({ field: { onChange, value } }) => (
                <Input label="Professional Bio" placeholder="Tell us about your expertise..." onChangeText={onChange} value={value} multiline numberOfLines={3} style={{ height: 100, textAlignVertical: 'top' }} />
              )}
            />

            <Text style={styles.label}>Government ID (Verification Required)</Text>
            <TouchableOpacity onPress={handlePickImage} style={styles.imagePicker}>
              {govId ? (
                <Image source={{ uri: govId.uri }} style={styles.previewImage} />
              ) : (
                <View style={styles.pickerPlaceholder}>
                  <Text style={styles.pickerText}>Upload Photo ID</Text>
                  <Text style={styles.pickerSubtext}>Aadhar, PAN or Passport</Text>
                </View>
              )}
            </TouchableOpacity>

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <Input label="Password" placeholder="••••••••" onChangeText={onChange} value={value} error={errors.password?.message} isPassword />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <Input label="Confirm Password" placeholder="••••••••" onChangeText={onChange} value={value} error={errors.confirmPassword?.message} isPassword />
              )}
            />

            <Button 
              title="Apply for Agent Account" 
              onPress={handleSubmit(onSubmit)}
              style={styles.button}
            />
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
  },
  header: {
    marginBottom: 32,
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
  },
  form: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.text,
    marginBottom: 8,
    marginLeft: 4,
  },
  imagePicker: {
    height: 150,
    borderRadius: theme.SIZES.radius,
    backgroundColor: theme.COLORS.surface,
    borderWidth: 1,
    borderColor: theme.COLORS.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  pickerPlaceholder: {
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.COLORS.primary,
  },
  pickerSubtext: {
    fontSize: 12,
    color: theme.COLORS.textMuted,
    marginTop: 4,
  },
  button: {
    marginTop: 16,
    marginBottom: 40,
  }
});

export default RegisterAgentScreen;
