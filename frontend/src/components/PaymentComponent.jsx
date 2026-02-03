/**
 * Payment Integration - Frontend Component (React)
 * Secure payment flow with Razorpay
 * 
 * Security: Never handles secret keys - all sensitive operations on backend
 */

import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

/**
 * PaymentComponent - Handles payment creation and verification
 */
const PaymentComponent = () => {
    const [loading, setLoading] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState(null);
    const [error, setError] = useState(null);

    /**
     * Step 1: Create payment order on backend
     */
    const createPaymentOrder = async (amount, currency = 'INR') => {
        try {
            setLoading(true);
            setError(null);

            const response = await axios.post(
                `${API_BASE_URL}/payments/create-order`,
                {
                    amount: amount, // Amount in paise (50000 = ₹500)
                    currency: currency,
                    receipt: `receipt_${Date.now()}`,
                    notes: {
                        purpose: 'subscription',
                        user_id: '123'
                    }
                },
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return response.data;
        } catch (err) {
            console.error('Order creation failed:', err);
            setError(err.response?.data?.detail?.message || 'Failed to create order');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Step 2: Open Razorpay checkout
     */
    const openRazorpayCheckout = (orderData) => {
        return new Promise((resolve, reject) => {
            const options = {
                key: orderData.key_id, // Public key from backend
                amount: orderData.amount,
                currency: orderData.currency,
                name: 'FinTech Platform',
                description: 'Premium Subscription',
                image: '/logo.png', // Your logo
                order_id: orderData.order_id,

                // Success handler
                handler: function (response) {
                    resolve({
                        order_id: response.razorpay_order_id,
                        payment_id: response.razorpay_payment_id,
                        signature: response.razorpay_signature
                    });
                },

                // Prefill user details
                prefill: {
                    name: 'John Doe',
                    email: 'john@example.com',
                    contact: '9999999999'
                },

                // Payment method preferences
                method: {
                    upi: true,
                    card: true,
                    netbanking: true,
                    wallet: true
                },

                // Theme customization
                theme: {
                    color: '#3399cc',
                    backdrop_color: '#000000'
                },

                // Modal close handler
                modal: {
                    ondismiss: function () {
                        reject(new Error('Payment cancelled by user'));
                    }
                }
            };

            const rzp = new window.Razorpay(options);

            // Error handler
            rzp.on('payment.failed', function (response) {
                reject(new Error(response.error.description));
            });

            rzp.open();
        });
    };

    /**
     * Step 3: Verify payment signature on backend
     */
    const verifyPayment = async (paymentData) => {
        try {
            setLoading(true);

            const response = await axios.post(
                `${API_BASE_URL}/payments/verify`,
                {
                    order_id: paymentData.order_id,
                    payment_id: paymentData.payment_id,
                    signature: paymentData.signature
                },
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return response.data;
        } catch (err) {
            console.error('Payment verification failed:', err);
            setError(err.response?.data?.detail?.message || 'Payment verification failed');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Complete payment flow
     */
    const handlePayment = async (amount) => {
        try {
            setLoading(true);
            setError(null);
            setPaymentStatus('creating_order');

            // Step 1: Create order
            console.log('Creating payment order...');
            const orderData = await createPaymentOrder(amount);
            console.log('Order created:', orderData.order_id);

            setPaymentStatus('awaiting_payment');

            // Step 2: Open Razorpay checkout
            console.log('Opening payment gateway...');
            const paymentResponse = await openRazorpayCheckout(orderData);
            console.log('Payment successful:', paymentResponse.payment_id);

            setPaymentStatus('verifying');

            // Step 3: Verify payment on backend
            console.log('Verifying payment...');
            const verificationResult = await verifyPayment(paymentResponse);
            console.log('Payment verified:', verificationResult);

            setPaymentStatus('success');
            return verificationResult;

        } catch (err) {
            console.error('Payment flow error:', err);
            setPaymentStatus('failed');
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Render payment button and status
     */
    return (
        <div className="payment-container">
            <h2>Secure Payment</h2>

            {/* Payment Button */}
            <button
                onClick={() => handlePayment(50000)} // ₹500
                disabled={loading}
                className="payment-button"
            >
                {loading ? 'Processing...' : 'Pay ₹500'}
            </button>

            {/* Payment Status */}
            {paymentStatus && (
                <div className={`status status-${paymentStatus}`}>
                    {paymentStatus === 'creating_order' && '⏳ Creating order...'}
                    {paymentStatus === 'awaiting_payment' && '💳 Complete payment...'}
                    {paymentStatus === 'verifying' && '🔒 Verifying payment...'}
                    {paymentStatus === 'success' && '✅ Payment successful!'}
                    {paymentStatus === 'failed' && '❌ Payment failed'}
                </div>
            )}

            {/* Error Display */}
            {error && (
                <div className="error">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {/* Success Message */}
            {paymentStatus === 'success' && (
                <div className="success-message">
                    <h3>🎉 Payment Successful!</h3>
                    <p>Your subscription has been activated.</p>
                </div>
            )}
        </div>
    );
};

/**
 * Add Razorpay script to HTML
 * Place this in your index.html or use a script loader
 */
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

/**
 * Example: Initialize Razorpay on component mount
 */
const PaymentApp = () => {
    const [scriptLoaded, setScriptLoaded] = useState(false);

    React.useEffect(() => {
        loadRazorpayScript().then(setScriptLoaded);
    }, []);

    if (!scriptLoaded) {
        return <div>Loading payment gateway...</div>;
    }

    return <PaymentComponent />;
};

export default PaymentApp;


/**
 * USAGE EXAMPLE:
 * 
 * import PaymentApp from './components/PaymentApp';
 * 
 * function App() {
 *   return (
 *     <div>
 *       <PaymentApp />
 *     </div>
 *   );
 * }
 */


/**
 * CSS STYLING (payment.css)
 */
const styles = `
.payment-container {
  max-width: 400px;
  margin: 50px auto;
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  color: white;
  text-align: center;
}

.payment-button {
  width: 100%;
  padding: 15px 30px;
  font-size: 18px;
  font-weight: 600;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin: 20px 0;
}

.payment-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 255, 255, 0.3);
}

.payment-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.status {
  padding: 12px;
  border-radius: 6px;
  margin: 15px 0;
  font-weight: 500;
  animation: pulse 2s infinite;
}

.status-creating_order,
.status-awaiting_payment,
.status-verifying {
  background: rgba(255, 255, 255, 0.2);
}

.status-success {
  background: rgba(0, 255, 0, 0.2);
}

.status-failed {
  background: rgba(255, 0, 0, 0.2);
}

.error {
  background: rgba(255, 0, 0, 0.2);
  padding: 12px;
  border-radius: 6px;
  margin: 15px 0;
  border-left: 4px solid #ff4444;
}

.success-message {
  margin-top: 20px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
`;

/**
 * SECURITY BEST PRACTICES:
 * 
 * ✅ DO:
 * - Always verify payment on backend
 * - Use HTTPS in production
 * - Store JWT tokens securely
 * - Handle errors gracefully
 * - Log payment attempts
 * 
 * ❌ DON'T:
 * - Never trust frontend success alone
 * - Never expose secret keys
 * - Never skip signature verification
 * - Never store card details
 */
