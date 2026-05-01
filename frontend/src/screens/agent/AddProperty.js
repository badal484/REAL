import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity, 
  Alert,
  Image,
  Platform
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { launchImageLibrary } from 'react-native-image-picker';
import { propertySchema } from '../../validators/schemas';
import api from '../../utils/api';
import theme from '../../constants/theme';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Header from '../../components/Header';
import LoadingOverlay from '../../components/LoadingOverlay';

const STEPS = ['Basics', 'Location', 'Amenities', 'Photos'];
const TYPE_OPTIONS = ['Apartment', 'Villa', 'Plot', 'PG', 'Commercial'];
const AMENITIES = ['Gym', 'Pool', 'Parking', 'Security', 'Clubhouse', 'Garden', 'Elevator', 'Power Backup'];

const AddProperty = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [vrImage, setVrImage] = useState(null);

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: '', description: '', price: '', bhk: '', propertyType: 'Apartment',
      furnishing: 'Unfurnished', totalArea: '', address: '', locality: '', city: '',
      amenities: []
    }
  });

  const handlePickImages = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 10,
      quality: 0.8,
    });
    if (result.assets) {
      setImages([...images, ...result.assets]);
    }
  };

  const handlePickVR = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 1.0, // High quality for VR
    });
    if (result.assets) {
      setVrImage(result.assets[0]);
    }
  };

  const onSubmit = async (data) => {
    if (images.length === 0) {
      Alert.alert('Required', 'Please upload at least one property image.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append JSON fields
      Object.keys(data).forEach(key => {
        if (key === 'amenities') {
          data[key].forEach(item => formData.append('amenities[]', item));
        } else {
          formData.append(key, data[key]);
        }
      });

      // Append Images
      images.forEach((img, idx) => {
        formData.append('images', {
          uri: Platform.OS === 'ios' ? img.uri.replace('file://', '') : img.uri,
          type: img.type,
          name: `img_${idx}.jpg`,
        });
      });

      // Append VR Image
      if (vrImage) {
        formData.append('vrImage', {
          uri: Platform.OS === 'ios' ? vrImage.uri.replace('file://', '') : vrImage.uri,
          type: vrImage.type,
          name: 'vr_pano.jpg',
        });
      }

      const response = await api.post('/properties', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        Alert.alert(
          'Success', 
          'Property listing submitted! It will be live after admin approval.',
          [{ text: 'OK', onPress: () => navigation.navigate('Listings') }]
        );
      }
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit property.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 0: // Basics
        return (
          <View>
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, value } }) => (
                <Input label="Listing Title" placeholder="Luxurious 3 BHK Sea View Apartment" onChangeText={onChange} value={value} error={errors.title?.message} />
              )}
            />
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, value } }) => (
                <Input label="Description" placeholder="Detail the property features..." onChangeText={onChange} value={value} multiline numberOfLines={4} style={{ height: 120, textAlignVertical: 'top' }} error={errors.description?.message} />
              )}
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="price"
                  render={({ field: { onChange, value } }) => (
                    <Input label="Price (₹)" placeholder="12500000" keyboardType="numeric" onChangeText={onChange} value={value.toString()} error={errors.price?.message} />
                  )}
                />
              </View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1 }}>
                <Controller
                  control={control}
                  name="bhk"
                  render={({ field: { onChange, value } }) => (
                    <Input label="BHK" placeholder="3" keyboardType="numeric" onChangeText={onChange} value={value.toString()} error={errors.bhk?.message} />
                  )}
                />
              </View>
            </View>
          </View>
        );
      case 1: // Location
        return (
          <View>
            <Controller
              control={control}
              name="address"
              render={({ field: { onChange, value } }) => (
                <Input label="Full Address" placeholder="Flat 402, Building X..." onChangeText={onChange} value={value} error={errors.address?.message} />
              )}
            />
            <Controller
              control={control}
              name="locality"
              render={({ field: { onChange, value } }) => (
                <Input label="Locality" placeholder="Worli" onChangeText={onChange} value={value} error={errors.locality?.message} />
              )}
            />
            <Controller
              control={control}
              name="city"
              render={({ field: { onChange, value } }) => (
                <Input label="City" placeholder="Mumbai" onChangeText={onChange} value={value} error={errors.city?.message} />
              )}
            />
          </View>
        );
      case 2: // Amenities
        return (
          <View>
            <Text style={styles.label}>Select Amenities</Text>
            <View style={styles.chipGroup}>
              {AMENITIES.map(item => {
                const selected = watch('amenities').includes(item);
                return (
                  <TouchableOpacity 
                    key={item} 
                    style={[styles.chip, selected && styles.chipActive]}
                    onPress={() => {
                      const current = watch('amenities');
                      if (selected) setValue('amenities', current.filter(i => i !== item));
                      else setValue('amenities', [...current, item]);
                    }}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextActive]}>{item}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      case 3: // Photos
        return (
          <View>
            <Text style={styles.label}>Property Photos (Max 10)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoList}>
              {images.map((img, idx) => (
                <View key={idx} style={styles.photoBox}>
                  <Image source={{ uri: img.uri }} style={styles.photo} />
                  <TouchableOpacity style={styles.removeBtn} onPress={() => setImages(images.filter((_, i) => i !== idx))}>
                    <Text style={styles.removeText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
              {images.length < 10 && (
                <TouchableOpacity style={styles.addPhotoBtn} onPress={handlePickImages}>
                  <Text style={styles.addPhotoIcon}>+</Text>
                </TouchableOpacity>
              )}
            </ScrollView>

            <Text style={[styles.label, { marginTop: 32 }]}>360° VR Image (Optional)</Text>
            <TouchableOpacity style={styles.vrPicker} onPress={handlePickVR}>
              {vrImage ? (
                <Image source={{ uri: vrImage.uri }} style={styles.vrPreview} />
              ) : (
                <Text style={styles.vrText}>Pick Panorama Image (2:1 Ratio)</Text>
              )}
            </TouchableOpacity>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header showBack title="Add Property" />
      <LoadingOverlay visible={loading} message="Uploading Property..." />
      
      <View style={styles.stepper}>
        {STEPS.map((s, idx) => (
          <View key={idx} style={styles.stepIndicator}>
            <View style={[styles.stepDot, step >= idx && styles.stepDotActive]} />
            <Text style={[styles.stepLabel, step === idx && styles.stepLabelActive]}>{s}</Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {renderStepContent()}
        
        <View style={styles.footer}>
          {step > 0 && (
            <Button 
              title="Back" 
              variant="outline" 
              style={{ flex: 1, marginRight: 8 }} 
              onPress={() => setStep(step - 1)} 
            />
          )}
          <Button 
            title={step === STEPS.length - 1 ? "Publish Listing" : "Continue"} 
            style={{ flex: 2 }} 
            onPress={step === STEPS.length - 1 ? handleSubmit(onSubmit) : () => setStep(step + 1)} 
          />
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
  stepper: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: theme.COLORS.surface,
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: theme.COLORS.divider,
  },
  stepIndicator: {
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.COLORS.border,
    marginBottom: 4,
  },
  stepDotActive: {
    backgroundColor: theme.COLORS.primary,
  },
  stepLabel: {
    fontSize: 10,
    color: theme.COLORS.textMuted,
    fontWeight: '700',
  },
  stepLabelActive: {
    color: theme.COLORS.primary,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.COLORS.text,
    marginBottom: 16,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: theme.COLORS.surfaceVariant,
    marginRight: 10,
    marginBottom: 10,
  },
  chipActive: {
    backgroundColor: theme.COLORS.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.textSecondary,
  },
  chipTextActive: {
    color: theme.COLORS.textLight,
  },
  photoList: {
    flexDirection: 'row',
  },
  photoBox: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginRight: 12,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  removeBtn: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: theme.COLORS.error,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  addPhotoBtn: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: theme.COLORS.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.COLORS.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoIcon: {
    fontSize: 32,
    color: theme.COLORS.textMuted,
  },
  vrPicker: {
    height: 150,
    backgroundColor: theme.COLORS.surfaceVariant,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.COLORS.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  vrText: {
    color: theme.COLORS.textMuted,
    fontWeight: '600',
  },
  vrPreview: {
    width: '100%',
    height: '100%',
  },
  footer: {
    flexDirection: 'row',
    marginTop: 40,
  }
});

export default AddProperty;
