import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
    MapPin, Star, Calendar, Shield, Heart, Share2, 
    IndianRupee, User, Clock, Eye, MessageCircle,
    CheckCircle, AlertTriangle, ArrowLeft, ChevronLeft,
    ChevronRight, Phone, Mail
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ItemDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isFavorite, setIsFavorite] = useState(false);
    const [showContactInfo, setShowContactInfo] = useState(false);
    const [bookingData, setBookingData] = useState({
        startDate: '',
        endDate: '',
        totalDays: 0,
        totalAmount: 0,
        message: ''
    });
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

    useEffect(() => {
        fetchItemDetails();
        fetchReviews();
    }, [id]);

    useEffect(() => {
        if (bookingData.startDate && bookingData.endDate) {
            const start = new Date(bookingData.startDate);
            const end = new Date(bookingData.endDate);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays > 0 && item) {
                const totalAmount = diffDays * item.price + (item.deposit || 0);
                setBookingData(prev => ({
                    ...prev,
                    totalDays: diffDays,
                    totalAmount: totalAmount
                }));
            }
        }
    }, [bookingData.startDate, bookingData.endDate, item]);

    const fetchItemDetails = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/items/${id}`);
            setItem(response.data.item);
            
            // Check if item is in favorites
         
        } catch (error) {
            console.error('Error fetching item details:', error);
            toast.error('Item not found');
            navigate('/search');
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/items/${id}/reviews`);
            setReviews(response.data.reviews || []);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    };

    const toggleFavorite = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to add favorites');
            return;
        }

        try {
            await axios.post(`${API_BASE_URL}/items/${id}/favorite`);
            setIsFavorite(!isFavorite);
            toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
        } catch (error) {
            console.error('Error toggling favorite:', error);
            toast.error('Failed to update favorites');
        }
    };

    const handleBookingSubmit = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to book equipment');
            return;
        }

        if (!bookingData.startDate || !bookingData.endDate) {
            toast.error('Please select booking dates');
            return;
        }

        if (new Date(bookingData.startDate) < new Date()) {
            toast.error('Start date cannot be in the past');
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/bookings`, {
                itemId: id,
                startDate: bookingData.startDate,
                endDate: bookingData.endDate,
                totalAmount: bookingData.totalAmount,
                message: bookingData.message
            });

            toast.success('Booking request sent successfully!');
            navigate(`/bookings/${response.data.booking._id}`);
        } catch (error) {
            const message = error.response?.data?.error || 'Booking failed';
            toast.error(message);
        }
    };

    const submitReview = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to leave a review');
            return;
        }

        try {
            await axios.post(`${API_BASE_URL}/items/${id}/reviews`, {
                rating: newReview.rating,
                comment: newReview.comment
            });
            
            setNewReview({ rating: 5, comment: '' });
            fetchReviews();
            toast.success('Review submitted successfully!');
        } catch (error) {
            const message = error.response?.data?.error || 'Failed to submit review';
            toast.error(message);
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen text="Loading equipment details..." />;
    }

    if (!item) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Equipment not found</h2>
                    <button
                        onClick={() => navigate('/search')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                    >
                        Browse Equipment
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Back Button */}
            <div className="bg-white border-b">
                <div className="container mx-auto px-4 py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Back to results</span>
                    </button>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Image Gallery */}
                        <div className="bg-white rounded-xl shadow-md overflow-hidden">
                            <div className="relative">
                                <img
                                    src={item.images?.[currentImageIndex] || '/api/placeholder/800/400'}
                                    alt={item.title}
                                    className="w-full h-96 object-cover"
                                />
                                
                                {/* Navigation Arrows */}
                                {item.images?.length > 1 && (
                                    <>
                                        <button
                                            onClick={() => setCurrentImageIndex(prev => 
                                                prev === 0 ? item.images.length - 1 : prev - 1
                                            )}
                                            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opalocation-50 text-white p-2 rounded-full hover:bg-opalocation-70"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => setCurrentImageIndex(prev => 
                                                prev === item.images.length - 1 ? 0 : prev + 1
                                            )}
                                            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opalocation-50 text-white p-2 rounded-full hover:bg-opalocation-70"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </>
                                )}

                                {/* Favorite & Share Buttons */}
                                <div className="absolute top-4 right-4 flex space-x-2">
                                    <button
                                        onClick={toggleFavorite}
                                        className="bg-white bg-opalocation-90 p-2 rounded-full hover:bg-opalocation-100 transition-all"
                                    >
                                        <Heart 
                                            className={`w-5 h-5 ${
                                                isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'
                                            }`} 
                                        />
                                    </button>
                                    <button className="bg-white bg-opalocation-90 p-2 rounded-full hover:bg-opalocation-100 transition-all">
                                        <Share2 className="w-5 h-5 text-gray-600" />
                                    </button>
                                </div>

                                {/* Image Counter */}
                                {item.images?.length > 1 && (
                                    <div className="absolute bottom-4 right-4 bg-black bg-opalocation-50 text-white px-3 py-1 rounded-full text-sm">
                                        {currentImageIndex + 1} / {item.images.length}
                                    </div>
                                )}
                            </div>

                            {/* Thumbnail Strip */}
                            {item.images?.length > 1 && (
                                <div className="p-4">
                                    <div className="flex space-x-2 overflow-x-auto">
                                        {item.images.map((image, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setCurrentImageIndex(index)}
                                                className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                                                    currentImageIndex === index 
                                                        ? 'border-blue-500' 
                                                        : 'border-gray-200'
                                                }`}
                                            >
                                                <img
                                                    src={image}
                                                    alt={`View ${index + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Item Information */}
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{item.title}</h1>
                                    <div className="flex items-center space-x-4 text-gray-600">
                                        <div className="flex items-center space-x-1">
                                            <MapPin className="w-4 h-4" />
                                            <span>{item.location?.location}, {item.location?.pincode}</span>
                                        </div>
                                        <div className="flex items-center space-x-1">
                                            <Eye className="w-4 h-4" />
                                            <span>{item.views || 0} views</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center space-x-1">
                                        <IndianRupee className="w-6 h-6 text-green-600" />
                                        <span className="text-3xl font-bold text-green-600">
                                            {item.price}
                                        </span>
                                    </div>
                                    <span className="text-gray-500">per day</span>
                                </div>
                            </div>

                            {/* Rating */}
                            <div className="flex items-center space-x-2 mb-6">
                                <div className="flex items-center space-x-1">
                                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                                    <span className="font-semibold">{item.rating?.toFixed(1) || '4.5'}</span>
                                </div>
                                <span className="text-gray-500">
                                    ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                                </span>
                            </div>

                            {/* Features */}
                            {item.features?.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="font-semibold text-gray-900 mb-3">Key Features</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {item.features.map((feature, index) => (
                                            <span
                                                key={index}
                                                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                                            >
                                                {feature}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            <div className="mb-6">
                                <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
                                <p className="text-gray-700 leading-relaxed">{item.description}</p>
                            </div>

                            {/* Equipment Details */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div className="text-center p-4 bg-gray-50 rounded-lg">
                                    <Shield className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                                    <div className="text-sm font-medium text-gray-900 capitalize">{item.condition}</div>
                                    <div className="text-xs text-gray-500">Condition</div>
                                </div>
                                <div className="text-center p-4 bg-gray-50 rounded-lg">
                                    <Calendar className="w-6 h-6 text-green-600 mx-auto mb-2" />
                                    <div className="text-sm font-medium text-gray-900">
                                        {item.minDays}-{item.maxDays} days
                                    </div>
                                    <div className="text-xs text-gray-500">Rental Period</div>
                                </div>
                                <div className="text-center p-4 bg-gray-50 rounded-lg">
                                    <IndianRupee className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                                    <div className="text-sm font-medium text-gray-900">
                                        ₹{item.deposit || 0}
                                    </div>
                                    <div className="text-xs text-gray-500">Security Deposit</div>
                                </div>
                                <div className="text-center p-4 bg-gray-50 rounded-lg">
                                    <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
                                    <div className="text-sm font-medium text-gray-900 capitalize">{item.status}</div>
                                    <div className="text-xs text-gray-500">Availability</div>
                                </div>
                            </div>

                            {/* rules */}
                            {item.rules && (
                                <div className="mb-6">
                                    <h3 className="font-semibold text-gray-900 mb-3">Rental rules</h3>
                                    <p className="text-gray-700 text-sm bg-gray-50 p-4 rounded-lg">
                                        {item.rules}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Owner Information */}
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">Equipment Owner</h3>
                            <div className="flex items-start space-x-4">
                                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">
                                        {item.owner?.name?.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-900">{item.owner?.name}</h4>
                                    <div className="flex items-center space-x-1 mb-2">
                                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                        <span className="text-sm text-gray-600">
                                            {item.owner?.rating?.toFixed(1) || '4.8'} rating
                                        </span>
                                    </div>
                                    <p className="text-gray-600 text-sm mb-3">
                                        Member since {new Date(item.owner?.createdAt).getFullYear()}
                                    </p>
                                    
                                    <div className="flex space-x-3">
                                        <button
                                            onClick={() => setShowContactInfo(!showContactInfo)}
                                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
                                        >
                                            Show Contact
                                        </button>
                                        <button className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm flex items-center space-x-1">
                                            <MessageCircle className="w-4 h-4" />
                                            <span>Message</span>
                                        </button>
                                    </div>

                                    {showContactInfo && (
                                        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                                            <div className="flex items-center space-x-2 text-sm text-gray-700 mb-2">
                                                <Phone className="w-4 h-4" />
                                                <span>{item.owner?.phone || '+91 98765 43210'}</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-sm text-gray-700">
                                                <Mail className="w-4 h-4" />
                                                <span>{item.owner?.email}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Reviews */}
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">
                                Reviews ({reviews.length})
                            </h3>

                            {/* Add Review Form */}
                            {isAuthenticated && (
                                <div className="mb-6 p-4 border border-gray-200 rounded-lg">
                                    <h4 className="font-medium text-gray-900 mb-3">Leave a Review</h4>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-sm text-gray-600 mb-1">Rating</label>
                                            <div className="flex space-x-1">
                                                {[1, 2, 3, 4, 5].map((rating) => (
                                                    <button
                                                        key={rating}
                                                        onClick={() => setNewReview(prev => ({ ...prev, rating }))}
                                                        className={`w-8 h-8 ${
                                                            rating <= newReview.rating 
                                                                ? 'text-yellow-400' 
                                                                : 'text-gray-300'
                                                        }`}
                                                    >
                                                        <Star className="w-full h-full fill-current" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <textarea
                                            value={newReview.comment}
                                            onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                                            placeholder="Share your experience with this equipment..."
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                        <button
                                            onClick={submitReview}
                                            disabled={!newReview.comment.trim()}
                                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opalocation-50 disabled:cursor-not-allowed"
                                        >
                                            Submit Review
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Reviews List */}
                            <div className="space-y-4">
                                {reviews.length > 0 ? (
                                    reviews.map((review) => (
                                        <div key={review._id} className="border-b border-gray-100 pb-4 last:border-b-0">
                                            <div className="flex items-start space-x-3">
                                                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                                                    <span className="text-gray-600 font-medium text-sm">
                                                        {review.user?.name?.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <h5 className="font-medium text-gray-900">
                                                            {review.user?.name}
                                                        </h5>
                                                        <div className="flex items-center space-x-1">
                                                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                                            <span className="text-sm text-gray-600">{review.rating}</span>
                                                        </div>
                                                    </div>
                                                    <p className="text-gray-700 text-sm mb-2">{review.comment}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-center py-4">
                                        No reviews yet. Be the first to review this equipment!
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Booking Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
                            <h3 className="font-semibold text-gray-900 mb-4">Book This Equipment</h3>
                            
                            {item.status === 'available' ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            value={bookingData.startDate}
                                            onChange={(e) => setBookingData(prev => ({ ...prev, startDate: e.target.value }))}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            End Date
                                        </label>
                                        <input
                                            type="date"
                                            value={bookingData.endDate}
                                            onChange={(e) => setBookingData(prev => ({ ...prev, endDate: e.target.value }))}
                                            min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Message (Optional)
                                        </label>
                                        <textarea
                                            value={bookingData.message}
                                            onChange={(e) => setBookingData(prev => ({ ...prev, message: e.target.value }))}
                                            rows={3}
                                            placeholder="Any special requests or questions..."
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    {/* Price Breakdown */}
                                    {bookingData.totalDays > 0 && (
                                        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span>₹{item.price} × {bookingData.totalDays} days</span>
                                                <span>₹{item.price * bookingData.totalDays}</span>
                                            </div>
                                            {item.deposit > 0 && (
                                                <div className="flex justify-between text-sm">
                                                    <span>Security Deposit</span>
                                                    <span>₹{item.deposit}</span>
                                                </div>
                                            )}
                                            <hr />
                                            <div className="flex justify-between font-semibold">
                                                <span>Total Amount</span>
                                                <span>₹{bookingData.totalAmount}</span>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        onClick={handleBookingSubmit}
                                        disabled={!bookingData.startDate || !bookingData.endDate}
                                        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opalocation-50 disabled:cursor-not-allowed font-medium"
                                    >
                                        {isAuthenticated ? 'Send Booking Request' : 'Login to Book'}
                                    </button>

                                    <div className="text-center">
                                        <p className="text-xs text-gray-500">
                                            You won't be charged until your request is accepted
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                                    <h4 className="font-medium text-gray-900 mb-2">Currently Unavailable</h4>
                                    <p className="text-gray-600 text-sm mb-4">
                                        This equipment is not available for booking right now.
                                    </p>
                                    <button className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700">
                                        Get Notified When Available
                                    </button>
                                </div>
                            )}

                            {/* Safety Notice */}
                            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <div className="flex items-start space-x-2">
                                    <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                                    <div>
                                        <h4 className="font-medium text-blue-900 text-sm">Safety First</h4>
                                        <p className="text-blue-700 text-xs mt-1">
                                            All equipment is verified and insured. Report any issues immediately.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemDetails;
