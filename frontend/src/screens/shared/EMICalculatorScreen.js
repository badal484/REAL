import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  TouchableOpacity 
} from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { calculateEMI } from '../../utils/emi';
import theme from '../../constants/theme';
import Header from '../../components/Header';
import Card from '../../components/Card';
import Input from '../../components/Input';

const EMICalculatorScreen = ({ route }) => {
  const initialPrice = route.params?.price || 5000000;
  
  const [propertyPrice, setPropertyPrice] = useState(initialPrice);
  const [downPayment, setDownPayment] = useState(20);
  const [interest, setInterest] = useState(8.5);
  const [tenure, setTenure] = useState(20);
  const [results, setResults] = useState(null);

  useEffect(() => {
    const res = calculateEMI({
      propertyPrice,
      downPaymentPercent: downPayment,
      annualInterestRate: interest,
      tenureYears: tenure
    });
    setResults(res);
  }, [propertyPrice, downPayment, interest, tenure]);

  const chartData = [
    {
      name: 'Principal',
      amount: results?.principal || 0,
      color: theme.COLORS.primary,
      legendFontColor: theme.COLORS.textSecondary,
      legendFontSize: 12
    },
    {
      name: 'Interest',
      amount: results?.totalInterest || 0,
      color: theme.COLORS.secondary,
      legendFontColor: theme.COLORS.textSecondary,
      legendFontSize: 12
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Header showBack title="Mortgage Calculator" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Results Overview */}
        <Card style={styles.resultCard}>
          <Text style={styles.resultLabel}>Estimated Monthly EMI</Text>
          <Text style={styles.resultValue}>₹{Math.round(results?.monthlyEMI || 0).toLocaleString('en-IN')}</Text>
          
          <View style={styles.chartContainer}>
            <PieChart
              data={chartData}
              width={theme.SIZES.width - 80}
              height={180}
              chartConfig={{ color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }}
              accessor={"amount"}
              backgroundColor={"transparent"}
              paddingLeft={"15"}
              absolute
            />
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.sumLabel}>Loan Amount</Text>
              <Text style={styles.sumValue}>₹{Math.round(results?.principal || 0).toLocaleString('en-IN')}</Text>
            </View>
            <View style={styles.sumDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.sumLabel}>Total Interest</Text>
              <Text style={styles.sumValue}>₹{Math.round(results?.totalInterest || 0).toLocaleString('en-IN')}</Text>
            </View>
          </View>
        </Card>

        {/* Control Section */}
        <View style={styles.controls}>
          {/* Property Price */}
          <View style={styles.controlGroup}>
            <View style={styles.row}>
              <Text style={styles.label}>Property Price</Text>
              <Text style={styles.val}>₹{propertyPrice.toLocaleString()}</Text>
            </View>
            <Input 
              keyboardType="numeric" 
              value={propertyPrice.toString()} 
              onChangeText={(v) => setPropertyPrice(Number(v) || 0)}
              style={styles.priceInput}
            />
          </View>

          {/* Down Payment Slider */}
          <View style={styles.controlGroup}>
            <View style={styles.row}>
              <Text style={styles.label}>Down Payment</Text>
              <Text style={styles.val}>{downPayment}%</Text>
            </View>
            <MultiSlider
              values={[downPayment]}
              min={0}
              max={90}
              onValuesChange={(v) => setDownPayment(v[0])}
              sliderLength={theme.SIZES.width - 40}
              selectedStyle={{ backgroundColor: theme.COLORS.primary }}
              markerStyle={styles.marker}
            />
          </View>

          {/* Interest Rate */}
          <View style={styles.controlGroup}>
            <View style={styles.row}>
              <Text style={styles.label}>Interest Rate (Annual)</Text>
              <Text style={styles.val}>{interest}%</Text>
            </View>
            <MultiSlider
              values={[interest]}
              min={1}
              max={20}
              step={0.1}
              onValuesChange={(v) => setInterest(v[0])}
              sliderLength={theme.SIZES.width - 40}
              selectedStyle={{ backgroundColor: theme.COLORS.primary }}
              markerStyle={styles.marker}
            />
          </View>

          {/* Tenure */}
          <View style={styles.controlGroup}>
            <View style={styles.row}>
              <Text style={styles.label}>Loan Tenure</Text>
              <Text style={styles.val}>{tenure} Years</Text>
            </View>
            <MultiSlider
              values={[tenure]}
              min={1}
              max={30}
              onValuesChange={(v) => setTenure(v[0])}
              sliderLength={theme.SIZES.width - 40}
              selectedStyle={{ backgroundColor: theme.COLORS.primary }}
              markerStyle={styles.marker}
            />
          </View>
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
  },
  resultCard: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 32,
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.COLORS.textSecondary,
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.COLORS.primary,
  },
  chartContainer: {
    marginVertical: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.COLORS.divider,
    paddingTop: 20,
    width: '100%',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  sumLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.COLORS.textMuted,
    textTransform: 'uppercase',
  },
  sumValue: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.COLORS.text,
    marginTop: 4,
  },
  sumDivider: {
    width: 1,
    height: '100%',
    backgroundColor: theme.COLORS.border,
  },
  controls: {
    paddingBottom: 40,
  },
  controlGroup: {
    marginBottom: 32,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.COLORS.text,
  },
  val: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.COLORS.secondary,
  },
  priceInput: {
    height: 48,
  },
  marker: {
    backgroundColor: theme.COLORS.surface,
    borderWidth: 2,
    borderColor: theme.COLORS.primary,
    height: 20,
    width: 20,
    borderRadius: 10,
  }
});

export default EMICalculatorScreen;
