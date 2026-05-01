import RazorpayCheckout from 'react-native-razorpay';
import api from './api';
import theme from '../constants/theme';
import { Alert } from 'react-native';

/**
 * Razorpay Payment Utility
 */

export const processListingPayment = async (propertyId, user) => {
  try {
    // 1. Create order on backend
    const orderResponse = await api.post('/payments/create-order', { propertyId });
    
    if (!orderResponse.data.success) {
      throw new Error(orderResponse.data.message || 'Failed to initialize payment');
    }

    const { orderId, amount, key } = orderResponse.data.data;

    // 2. Open Razorpay Checkout
    const options = {
      description: 'Featured Property Listing (30 Days)',
      image: 'https://cdn-icons-png.flaticon.com/512/3081/3081518.png', // UrbanSpace Logo
      currency: 'INR',
      key: key, // Razorpay Key ID
      amount: amount,
      name: 'UrbanSpace Real Estate',
      order_id: orderId,
      prefill: {
        email: user.email,
        contact: user.phone,
        name: user.name
      },
      theme: { color: theme.COLORS.primary }
    };

    return new Promise((resolve, reject) => {
      RazorpayCheckout.open(options)
        .then(async (data) => {
          // 3. Optional: Trigger immediate verification for UI responsiveness
          // Note: Backend webhook is the source of truth, but this provides immediate feedback.
          try {
            await api.get(`/payments/verify/${orderId}`);
            resolve({ success: true, data });
          } catch (e) {
            // Even if verification fails here, webhook might still succeed
            resolve({ success: true, pending: true, data });
          }
        })
        .catch((error) => {
          console.log('[PAYMENT] Checkout failed:', error);
          Alert.alert('Payment Cancelled', error.description || 'The transaction was not completed.');
          reject(error);
        });
    });

  } catch (error) {
    Alert.alert('Payment Error', error.message);
    throw error;
  }
};
