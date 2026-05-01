import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  TextInput,
  ActivityIndicator
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import api from '../../utils/api';
import theme from '../../constants/theme';
import PropertyCard from '../../components/PropertyCard';
import EmptyState from '../../components/EmptyState';

const BHK_OPTIONS = [1, 2, 3, 4, 5];
const TYPE_OPTIONS = ['Apartment', 'Villa', 'Plot', 'PG', 'Commercial'];

const SearchScreen = ({ navigation, route }) => {
  const [query, setQuery] = useState(route.params?.type || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filter States
  const [priceRange, setPriceRange] = useState([0, 50000000]); // 0 to 5 Cr
  const [selectedBhk, setSelectedBhk] = useState(null);
  const [selectedType, setSelectedType] = useState(route.params?.type || null);

  const bottomSheetRef = useRef(null);
  const snapPoints = useMemo(() => ['65%'], []);

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/properties/search', {
        params: {
          q: query,
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
          bhk: selectedBhk,
          type: selectedType,
          page: 1,
          limit: 20
        }
      });
      if (data.success) {
        setResults(data.data);
      }
    } catch (error) {
      console.error('[SEARCH] Failed:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderBackdrop = (props) => (
    <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Search Bar */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.input}
            placeholder="Search by city, locality or project..."
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity onPress={() => bottomSheetRef.current?.expand()} style={styles.filterBtn}>
            <Text style={styles.filterIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Results List */}
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color={theme.COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlashList
            data={results}
            keyExtractor={item => item._id}
            renderItem={({ item }) => (
              <PropertyCard 
                property={item} 
                onPress={() => navigation.navigate('PropertyDetails', { id: item._id })}
              />
            )}
            estimatedItemSize={350}
            contentContainerStyle={styles.listPadding}
            ListEmptyComponent={
              <EmptyState 
                title="No Properties Found" 
                description="Try adjusting your filters or search query to see more results."
                actionTitle="Clear Filters"
                onAction={() => {
                  setQuery('');
                  setSelectedBhk(null);
                  setSelectedType(null);
                  setPriceRange([0, 50000000]);
                  handleSearch();
                }}
              />
            }
          />
        )}
      </View>

      {/* Filter Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
      >
        <BottomSheetView style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Filters</Text>
          
          {/* Price Range */}
          <View style={styles.filterSection}>
            <View style={styles.row}>
              <Text style={styles.filterLabel}>Price Range</Text>
              <Text style={styles.rangeValue}>
                ₹{(priceRange[0]/100000).toFixed(0)}L - ₹{(priceRange[1]/10000000).toFixed(1)}Cr
              </Text>
            </View>
            <MultiSlider
              values={priceRange}
              min={0}
              max={50000000}
              step={100000}
              onValuesChange={setPriceRange}
              selectedStyle={{ backgroundColor: theme.COLORS.primary }}
              trackStyle={{ height: 4 }}
              markerStyle={styles.marker}
              sliderLength={theme.SIZES.width - 64}
            />
          </View>

          {/* BHK Selector */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>BHK</Text>
            <View style={styles.chipGroup}>
              {BHK_OPTIONS.map(val => (
                <TouchableOpacity 
                  key={val} 
                  style={[styles.chip, selectedBhk === val && styles.chipActive]}
                  onPress={() => setSelectedBhk(selectedBhk === val ? null : val)}
                >
                  <Text style={[styles.chipText, selectedBhk === val && styles.chipTextActive]}>{val} BHK</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Property Type */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Property Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipGroup}>
              {TYPE_OPTIONS.map(val => (
                <TouchableOpacity 
                  key={val} 
                  style={[styles.chip, selectedType === val && styles.chipActive]}
                  onPress={() => setSelectedType(selectedType === val ? null : val)}
                >
                  <Text style={[styles.chipText, selectedType === val && styles.chipTextActive]}>{val}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <TouchableOpacity 
            style={styles.applyBtn} 
            onPress={() => {
              handleSearch();
              bottomSheetRef.current?.close();
            }}
          >
            <Text style={styles.applyBtnText}>Apply Filters</Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheet>
    </SafeAreaView>
  );
};

// Simple ScrollView for chips
const ScrollView = ({ children, horizontal, showsHorizontalScrollIndicator, contentContainerStyle }) => (
  <View style={contentContainerStyle}>{children}</View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.COLORS.background,
  },
  header: {
    padding: 16,
    backgroundColor: theme.COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.COLORS.border,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.COLORS.surfaceVariant,
    borderRadius: theme.SIZES.radius,
    paddingHorizontal: 12,
    height: 52,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.COLORS.text,
  },
  filterBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  filterIcon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  listPadding: {
    padding: 16,
  },
  sheetContent: {
    padding: 24,
  },
  sheetTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.COLORS.primary,
    marginBottom: 24,
  },
  filterSection: {
    marginBottom: 32,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.COLORS.text,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rangeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.secondary,
  },
  marker: {
    height: 24,
    width: 24,
    borderRadius: 12,
    backgroundColor: theme.COLORS.surface,
    borderWidth: 2,
    borderColor: theme.COLORS.primary,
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
    fontSize: 13,
    fontWeight: '600',
    color: theme.COLORS.textSecondary,
  },
  chipTextActive: {
    color: theme.COLORS.textLight,
  },
  applyBtn: {
    backgroundColor: theme.COLORS.primary,
    height: 56,
    borderRadius: theme.SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  applyBtnText: {
    color: theme.COLORS.textLight,
    fontSize: 16,
    fontWeight: '700',
  }
});

export default SearchScreen;
