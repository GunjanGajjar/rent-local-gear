import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
    Package, Calendar, Star, IndianRupee, Plus,
    TrendingUp, Users, Clock, Eye, Edit, Trash2,
    MessageCircle, Settings, Bell, Heart, MapPin
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
    const { user, isOwner } = useAuth();
    const [activeTab, setActiveTab] = useState(isOwner ? 'overview' : 'bookings');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        stats: {},
        recentBookings: [],
        myItems: [],
        favoriteItems: []
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const endpoints = ['/bookings/my'];
            if (isOwner) {
                endpoints.push('/items/owner/my-items', '/dashboard/stats');
            } else {
                endpoints.push('/items/favorites');
            }

            const responses = await Promise.all(
                endpoints.map(endpoint => 
                    axios.get(`${API_BASE_URL}${endpoint}`).catch(e => ({ data: {} }))
                )
            );

            setData({
                recentBookings: responses[0]?.data?.bookings || [],
                myItems: isOwner ? responses[1]?.data?.items || [] : [],
                stats: isOwner ? responses[2]?.data || {} : {},
                favoriteItems: !isOwner ? responses[1]?.data?.items || [] : []
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const tabs = isOwner ? [
        { id: 'overview', label: 'Overview', icon: TrendingUp },
        { id: 'items', label: 'My Items', icon: Package },
        { id: 'bookings', label: 'Bookings', icon: Calendar },
        { id: 'earnings', label: 'Earnings', icon: IndianRupee }
    ] : [
        { id: 'bookings', label: 'My Bookings', icon: Calendar },
        { id: 'favorites', label: 'Favorites', icon: Heart },
        { id: 'profile', label: 'Profile', icon: Settings }
    ];

    if (loading) {
        return <LoadingSpinner fullScreen text="Loading your dashboard..." />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Welcome back, {user?.name}!
                    </h1>
                    <p className="text-gray-600 mt-2">
                        {isOwner 
                            ? 'Manage your equipment listings and track your earnings'
                            : 'View your bookings and discover new equipment'
                        }
                    </p>
                </div>

                {/* Stats Overview (Owner Only) */}
                {isOwner && activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm">Total Items</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {data.myItems.length}
                                    </p>
                                </div>
                                <div className="p-3 bg-blue-100 rounded-full">
                                    <Package className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm">Active Bookings</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {data.recentBookings.filter(b => b.status === 'active').length}
                                    </p>
                                </div>
                                <div className="p-3 bg-green-100 rounded-full">
                                    <Calendar className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm">This Month</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        ₹{data.stats.monthlyEarnings || 0}
                                    </p>
                                </div>
                                <div className="p-3 bg-yellow-100 rounded-full">
                                    <IndianRupee className="w-6 h-6 text-yellow-600" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-sm">Avg Rating</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {data.stats.averageRating?.toFixed(1) || '4.5'}
                                    </p>
                                </div>
                                <div className="p-3 bg-purple-100 rounded-full">
                                    <Star className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab Navigation */}
                <div className="bg-white rounded-xl shadow-md mb-8">
                    <div className="border-b border-gray-200">
                        <nav className="flex space-x-8 px-6">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm ${
                                        activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    <tab.icon className="w-5 h-5" />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <div className="p-6">
                        {/* My Items Tab (Owner) */}
                        {activeTab === 'items' && isOwner && (
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        My Equipment ({data.myItems.length})
                                    </h2>
                                    <Link
                                        to="/add-item"
                                        className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>Add New Item</span>
                                    </Link>
                                </div>

                                {data.myItems.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {data.myItems.map((item) => (
                                            <div key={item._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                                                <div className="relative mb-4">
                                                    <img
                                                        src={item.images?.[0] || '/api/placeholder/300/200'}
                                                        alt={item.title}
                                                        className="w-full h-40 object-cover rounded-lg"
                                                    />
                                                    <div className="absolute top-2 right-2 flex space-x-1">
                                                        <Link
                                                            to={`/items/${item._id}/edit`}
                                                            className="p-2 bg-white bg-opalocation-90 rounded-full hover:bg-opalocation-100"
                                                        >
                                                            <Edit className="w-4 h-4 text-gray-600" />
                                                        </Link>
                                                    </div>
                                                </div>
                                                
                                                <h3 className="font-semibold text-gray-900 mb-2">
                                                    {item.title}
                                                </h3>
                                                
                                                <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                                                    <span className="flex items-center space-x-1">
                                                        <IndianRupee className="w-4 h-4 text-green-600" />
                                                        <span className="font-medium text-green-600">
                                                            ₹{item.price}/day
                                                        </span>
                                                    </span>
                                                    <span className="flex items-center space-x-1">
                                                        <Eye className="w-4 h-4" />
                                                        <span>{item.views || 0}</span>
                                                    </span>
                                                </div>
                                                
                                                <div className="flex items-center justify-between">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                        item.status === 'available' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {item.status}
                                                    </span>
                                                    <div className="flex items-center space-x-1">
                                                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                                        <span className="text-sm">{item.rating?.toFixed(1) || '4.5'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No items yet</h3>
                                        <p className="text-gray-600 mb-4">Start earning by listing your first equipment</p>
                                        <Link
                                            to="/add-item"
                                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                                        >
                                            Add Your First Item
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Bookings Tab */}
                        {activeTab === 'bookings' && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                                    {isOwner ? 'Booking Requests' : 'My Bookings'} ({data.recentBookings.length})
                                </h2>

                                {data.recentBookings.length > 0 ? (
                                    <div className="space-y-4">
                                        {data.recentBookings.map((booking) => (
                                            <div key={booking._id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="flex space-x-4">
                                                        <img
                                                            src={booking.item?.images?.[0] || '/api/placeholder/100/100'}
                                                            alt={booking.item?.title}
                                                            className="w-16 h-16 object-cover rounded-lg"
                                                        />
                                                        <div>
                                                            <h3 className="font-semibold text-gray-900">
                                                                {booking.item?.title}
                                                            </h3>
                                                            <p className="text-gray-600 text-sm">
                                                                {isOwner ? `Rented by ${booking.user?.name}` : `Owner: ${booking.item?.owner?.name}`}
                                                            </p>
                                                            <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                                                                <Calendar className="w-4 h-4" />
                                                                <span>
                                                                    {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                            booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                            booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                            booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                                                            'bg-red-100 text-red-800'
                                                        }`}>
                                                            {booking.status}
                                                        </span>
                                                        <p className="text-lg font-bold text-green-600 mt-2">
                                                            ₹{booking.totalAmount}
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex justify-between items-center">
                                                    <div className="flex space-x-3">
                                                        <Link
                                                            to={`/bookings/${booking._id}`}
                                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                                        >
                                                            View Details
                                                        </Link>
                                                        <button className="text-gray-600 hover:text-gray-700 text-sm font-medium">
                                                            <MessageCircle className="w-4 h-4 inline mr-1" />
                                                            Message
                                                        </button>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Booked {new Date(booking.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                                            {isOwner ? 'No booking requests yet' : 'No bookings yet'}
                                        </h3>
                                        <p className="text-gray-600 mb-4">
                                            {isOwner 
                                                ? 'Your equipment will appear here when customers book them'
                                                : 'Equipment you rent will appear here'
                                            }
                                        </p>
                                        {!isOwner && (
                                            <Link
                                                to="/search"
                                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                                            >
                                                Browse Equipment
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Favorites Tab (user) */}
                        {activeTab === 'favorites' && !isOwner && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                                    Favorite Items ({data.favoriteItems.length})
                                </h2>

                                {data.favoriteItems.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {data.favoriteItems.map((item) => (
                                            <Link
                                                key={item._id}
                                                to={`/items/${item._id}`}
                                                className="group border rounded-lg p-4 hover:shadow-md transition-shadow"
                                            >
                                                <img
                                                    src={item.images?.[0] || '/api/placeholder/300/200'}
                                                    alt={item.title}
                                                    className="w-full h-40 object-cover rounded-lg mb-4"
                                                />
                                                
                                                <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600">
                                                    {item.title}
                                                </h3>
                                                
                                                <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                                                    <MapPin className="w-4 h-4" />
                                                    <span>{item.location}</span>
                                                </div>
                                                
                                                <div className="flex justify-between items-center">
                                                    <span className="flex items-center space-x-1">
                                                        <IndianRupee className="w-4 h-4 text-green-600" />
                                                        <span className="font-medium text-green-600">
                                                            ₹{item.price}/day
                                                        </span>
                                                    </span>
                                                    <div className="flex items-center space-x-1">
                                                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                                        <span className="text-sm">{item.rating?.toFixed(1) || '4.5'}</span>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
                                        <p className="text-gray-600 mb-4">
                                            Save equipment you're interested in to find them easily later
                                        </p>
                                        <Link
                                            to="/search"
                                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                                        >
                                            Discover Equipment
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
