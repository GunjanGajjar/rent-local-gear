import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
    CreditCard, IndianRupee, Calendar, MapPin, 
    Shield, CheckCircle, AlertCircle, ArrowLeft,
    User, Phone, Mail, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Checkout = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [paymentDetails, setPaymentDetails] = useState({
        upiId: '',
        cardNumber: '',
        cardExpiry: '',
        cardCvv: '',
        cardName: ''
    });
    
    const bookingId = searchParams.get('booking');

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        if (bookingId) {
            fetchBookingDetails();
        } else {
            navigate('/dashboard');
        }
    }, [bookingId, isAuthenticated]);

    const fetchBookingDetails = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/bookings/${bookingId}`);
            setBooking(response.data.booking);
        } catch (error) {
            console.error('Error fetching booking details:', error);
            toast.error('Booking not found');
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentMethodChange = (method) => {
        setPaymentMethod(method);
        setPaymentDetails({
            upiId: '',
            cardNumber: '',
            cardExpiry: '',
            cardCvv: '',
            cardName: ''
        });
    };

    const validatePaymentDetails = () => {
        if (paymentMethod === 'upi') {
            if (!paymentDetails.upiId.includes('@')) {
                toast.error('Please enter a valid UPI ID');
                return false;
            }
        } else if (paymentMethod === 'card') {
            if (!paymentDetails.cardNumber || paymentDetails.cardNumber.length !== 16) {
                toast.error('Please enter a valid 16-digit card number');
                return false;
            }
            if (!paymentDetails.cardExpiry || !paymentDetails.cardCvv || !paymentDetails.cardName) {
                toast.error('Please fill all card details');
                return false;
            }
        }
        return true;
    };

    const processPayment = async () => {
        if (!validatePaymentDetails()) return;

        setProcessing(true);
        try {
            // Simulate payment processing
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // Update booking status to confirmed
            await axios.put(`${API_BASE_URL}/bookings/${bookingId}/confirm-payment`, {
                paymentMethod,
                paymentDetails: paymentMethod === 'upi' ? 
                    { upiId: paymentDetails.upiId } : 
                    { 
                        cardLast4: paymentDetails.cardNumber.slice(-4),
                        cardType: 'visa' // In real app, detect card type
                    }
            });

            toast.success('Payment successful! Booking confirmed.');
            navigate(`/bookings/${bookingId}?success=true`);
        } catch (error) {
            const message = error.response?.data?.error || 'Payment failed';
            toast.error(message);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen text="Loading checkout details..." />;
    }

    if (!booking) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking not found</h2>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b">
                <div className="container mx-auto px-4 py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Back</span>
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900">Secure Checkout</h1>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Payment Form */}
                    <div className="space-y-6">
                        {/* Payment Method Selection */}
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Method</h2>
                            
                            <div className="space-y-3">
                                {/* UPI Payment */}
                                <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${
                                    paymentMethod === 'upi' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                                }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="upi"
                                        checked={paymentMethod === 'upi'}
                                        onChange={() => handlePaymentMethodChange('upi')}
                                        className="sr-only"
                                    />
                                    <div className="flex-1 flex items-center">
                                        <div className="w-12 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded flex items-center justify-center mr-3">
                                            <span className="text-white font-bold text-sm">UPI</span>
                                        </div>
                                        <div>
                                            <div className="font-medium">UPI Payment</div>
                                            <div className="text-sm text-gray-500">Pay using any UPI app</div>
                                        </div>
                                    </div>
                                </label>

                                {/* Card Payment */}
                                <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${
                                    paymentMethod === 'card' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                                }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="card"
                                        checked={paymentMethod === 'card'}
                                        onChange={() => handlePaymentMethodChange('card')}
                                        className="sr-only"
                                    />
                                    <div className="flex-1 flex items-center">
                                        <CreditCard className="w-8 h-8 text-blue-600 mr-3" />
                                        <div>
                                            <div className="font-medium">Debit/Credit Card</div>
                                            <div className="text-sm text-gray-500">Visa, MasterCard, RuPay</div>
                                        </div>
                                    </div>
                                </label>

                                {/* Net Banking */}
                                <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${
                                    paymentMethod === 'netbanking' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                                }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="netbanking"
                                        checked={paymentMethod === 'netbanking'}
                                        onChange={() => handlePaymentMethodChange('netbanking')}
                                        className="sr-only"
                                    />
                                    <div className="flex-1 flex items-center">
                                        <div className="w-8 h-8 bg-green-600 rounded flex items-center justify-center mr-3">
                                            <span className="text-white font-bold text-xs">NB</span>
                                        </div>
                                        <div>
                                            <div className="font-medium">Net Banking</div>
                                            <div className="text-sm text-gray-500">All major banks supported</div>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Payment Details Form */}
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Details</h3>
                            
                            {paymentMethod === 'upi' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        UPI ID
                                    </label>
                                    <input
                                        type="text"
                                        value={paymentDetails.upiId}
                                        onChange={(e) => setPaymentDetails(prev => ({ ...prev, upiId: e.target.value }))}
                                        placeholder="yourname@paytm"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            )}

                            {paymentMethod === 'card' && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Card Number
                                        </label>
                                        <input
                                            type="text"
                                            value={paymentDetails.cardNumber}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 16);
                                                setPaymentDetails(prev => ({ ...prev, cardNumber: value }));
                                            }}
                                            placeholder="1234 5678 9012 3456"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Cardholder Name
                                        </label>
                                        <input
                                            type="text"
                                            value={paymentDetails.cardName}
                                            onChange={(e) => setPaymentDetails(prev => ({ ...prev, cardName: e.target.value }))}
                                            placeholder="John Doe"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Expiry Date
                                            </label>
                                            <input
                                                type="text"
                                                value={paymentDetails.cardExpiry}
                                                onChange={(e) => {
                                                    let value = e.target.value.replace(/\D/g, '');
                                                    if (value.length >= 2) {
                                                        value = value.slice(0, 2) + '/' + value.slice(2, 4);
                                                    }
                                                    setPaymentDetails(prev => ({ ...prev, cardExpiry: value }));
                                                }}
                                                placeholder="MM/YY"
                                                maxLength={5}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                CVV
                                            </label>
                                            <input
                                                type="text"
                                                value={paymentDetails.cardCvv}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/\D/g, '').slice(0, 3);
                                                    setPaymentDetails(prev => ({ ...prev, cardCvv: value }));
                                                }}
                                                placeholder="123"
                                                maxLength={3}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {paymentMethod === 'netbanking' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Select Your Bank
                                    </label>
                                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                        <option value="">Choose your bank</option>
                                        <option value="sbi">State Bank of India</option>
                                        <option value="hdfc">HDFC Bank</option>
                                        <option value="icici">ICICI Bank</option>
                                        <option value="axis">Axis Bank</option>
                                        <option value="pnb">Punjab National Bank</option>
                                        <option value="bob">Bank of Baroda</option>
                                    </select>
                                </div>
                            )}
                        </div>

                        {/* Security Notice */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-start space-x-3">
                                <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                                <div>
                                    <h4 className="font-medium text-blue-900 mb-1">Secure Payment</h4>
                                    <p className="text-blue-700 text-sm">
                                        Your payment information is encrypted and secure. We never store your card details.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="space-y-6">
                        {/* Booking Summary */}
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Summary</h2>
                            
                            {/* Equipment Details */}
                            <div className="flex space-x-4 mb-6">
                                <img
                                    src={booking.item?.images?.[0] || '/api/placeholder/100/100'}
                                    alt={booking.item?.title}
                                    className="w-20 h-20 object-cover rounded-lg"
                                />
                                <div className="flex-1">
                                    <h3 className="font-semibold text-gray-900">{booking.item?.title}</h3>
                                    <div className="flex items-center space-x-1 text-sm text-gray-600 mt-1">
                                        <MapPin className="w-4 h-4" />
                                        <span>{booking.item?.location?.location}</span>
                                    </div>
                                    <div className="flex items-center space-x-1 text-sm text-gray-600 mt-1">
                                        <User className="w-4 h-4" />
                                        <span>by {booking.item?.owner?.name}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Booking Details */}
                            <div className="space-y-3 mb-6">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Rental Period:</span>
                                    <span className="font-medium">
                                        {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Duration:</span>
                                    <span className="font-medium">{booking.totalDays} days</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">user:</span>
                                    <span className="font-medium">{booking.user?.name}</span>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                <h4 className="font-medium text-gray-900 mb-3">Your Contact Information</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center space-x-2">
                                        <Mail className="w-4 h-4 text-gray-500" />
                                        <span>{user?.email}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Phone className="w-4 h-4 text-gray-500" />
                                        <span>{user?.phone || '+91 98765 43210'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Price Breakdown */}
                            <div className="border-t pt-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span>Rental (₹{booking.item?.price} × {booking.totalDays} days)</span>
                                        <span>₹{booking.item?.price * booking.totalDays}</span>
                                    </div>
                                    
                                    {booking.item?.deposit > 0 && (
                                        <div className="flex justify-between">
                                            <span>Security Deposit</span>
                                            <span>₹{booking.item?.deposit}</span>
                                        </div>
                                    )}
                                    
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Service Fee</span>
                                        <span>₹{Math.round(booking.totalAmount * 0.05)}</span>
                                    </div>
                                    
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>GST (18%)</span>
                                        <span>₹{Math.round(booking.totalAmount * 0.18)}</span>
                                    </div>
                                    
                                    <hr className="my-3" />
                                    
                                    <div className="flex justify-between items-center text-lg font-bold">
                                        <span>Total Amount</span>
                                        <span className="text-green-600">₹{Math.round(booking.totalAmount * 1.23)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Booking rules */}
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h3 className="font-semibold text-gray-900 mb-3">Booking rules</h3>
                            <div className="space-y-2 text-sm text-gray-600">
                                <div className="flex items-start space-x-2">
                                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                                    <span>Full refund if cancelled 24 hours before rental start</span>
                                </div>
                                <div className="flex items-start space-x-2">
                                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                                    <span>Security deposit will be refunded after equipment return</span>
                                </div>
                                <div className="flex items-start space-x-2">
                                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                                    <span>Equipment must be returned in same condition</span>
                                </div>
                                <div className="flex items-start space-x-2">
                                    <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5" />
                                    <span>Late return charges: ₹{booking.item?.price}/day</span>
                                </div>
                            </div>
                        </div>

                        {/* Pay Button */}
                        <button
                            onClick={processPayment}
                            disabled={processing}
                            className="w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700 disabled:opalocation-50 disabled:cursor-not-allowed font-semibold text-lg flex items-center justify-center space-x-2"
                        >
                            {processing ? (
                                <>
                                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Processing Payment...</span>
                                </>
                            ) : (
                                <>
                                    <IndianRupee className="w-5 h-5" />
                                    <span>Pay ₹{Math.round(booking.totalAmount * 1.23)}</span>
                                </>
                            )}
                        </button>

                        <p className="text-center text-xs text-gray-500">
                            By proceeding with payment, you agree to our{' '}
                            <a href="/rules" className="text-blue-600 hover:underline">rules of Service</a>
                            {' '}and{' '}
                            <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
