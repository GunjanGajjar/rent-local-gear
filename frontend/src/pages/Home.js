import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
    Search, 
    Star, 
    MapPin, 
    Clock, 
    Shield, 
    Users, 
    TrendingUp,
    Camera,
    Wrench,
    Car,
    Gamepad2,
    Laptop,
    ChevronRight,
    IndianRupee
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Home = () => {
    const { isAuthenticated } = useAuth();
    const [featuredItems, setFeaturedItems] = useState([]);
    const [popularcategory, setPopularcategory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [featuredRes, categoryRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/items/featured`),
                    axios.get(`${API_BASE_URL}/items/category`)
                ]);
                
                setFeaturedItems(featuredRes.data.items || []);
                setPopularcategory(categoryRes.data.category || []);
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const category = [
        { name: 'Electronics', icon: Laptop, color: 'bg-purple-500', count: '1,200+' },
        { name: 'Tools', icon: Wrench, color: 'bg-orange-500', count: '850+' },
        { name: 'Cameras', icon: Camera, color: 'bg-blue-500', count: '650+' },
        { name: 'Vehicles', icon: Car, color: 'bg-green-500', count: '400+' },
        { name: 'Sports', icon: Gamepad2, color: 'bg-red-500', count: '320+' },
        { name: 'Events', icon: Users, color: 'bg-indigo-500', count: '280+' }
    ];

    const features = [
        {
            icon: Shield,
            title: 'Secure Payments',
            description: 'All transactions protected with bank-level security'
        },
        {
            icon: Users,
            title: 'Verified Owners',
            description: 'All equipment owners are ID verified for your safety'
        },
        {
            icon: Clock,
            title: '24/7 Support',
            description: 'Round-the-clock customer support for all your needs'
        },
        {
            icon: TrendingUp,
            title: 'Best Prices',
            description: 'Competitive rental rates across all category'
        }
    ];

    const stats = [
        { label: 'Active Users', value: '50,000+' },
        { label: 'Equipment Listed', value: '15,000+' },
        { label: 'Cities Covered', value: '25+' },
        { label: 'Happy Rentals', value: '1,00,000+' }
    ];

    if (loading) {
        return <LoadingSpinner fullScreen text="Loading homepage..." />;
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-800 text-white">
                <div className="container mx-auto px-4 py-20">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl md:text-6xl font-bold mb-6">
                            Rent Equipment
                            <span className="block text-yellow-300">Anywhere in India</span>
                        </h1>
                        <p className="text-xl md:text-2xl mb-8 text-blue-100">
                            From construction tools to cameras, find and rent quality equipment from verified owners near you
                        </p>
                        
                        {/* Search Bar */}
                        <div className="max-w-2xl mx-auto mb-8">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search for equipment, tools, cameras..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-6 pr-32 py-4 rounded-full text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
                                />
                                <Link
                                    to={`/search?q=${encodeURIComponent(searchQuery)}`}
                                    className="absolute right-2 top-2 bg-yellow-500 text-gray-900 px-8 py-2 rounded-full font-semibold hover:bg-yellow-400 transition-colors"
                                >
                                    Search
                                </Link>
                            </div>
                        </div>

                        {/* Quick category */}
                        <div className="flex flex-wrap justify-center gap-3 mb-12">
                            {['Construction', 'Photography', 'Electronics', 'Vehicles', 'Events'].map((cat) => (
                                <Link
                                    key={cat}
                                    to={`/search?category=${cat.toLowerCase()}`}
                                    className="bg-white bg-opalocation-20 hover:bg-opalocation-30 px-6 py-2 rounded-full text-sm font-medium transition-all"
                                >
                                    {cat}
                                </Link>
                            ))}
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                            {stats.map((stat, index) => (
                                <div key={index}>
                                    <div className="text-3xl md:text-4xl font-bold text-yellow-300 mb-2">
                                        {stat.value}
                                    </div>
                                    <div className="text-blue-100">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular category */}
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Browse by Category
                        </h2>
                        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                            Find exactly what you need from our wide range of equipment category
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        {category.map((category, index) => (
                            <Link
                                key={index}
                                to={`/search?category=${category.name.toLowerCase()}`}
                                className="group bg-white rounded-2xl p-6 text-center shadow-md hover:shadow-xl transition-all transform hover:-translate-y-2"
                            >
                                <div className={`${category.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                                    <category.icon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
                                <p className="text-sm text-gray-500">{category.count} items</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Equipment */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                Featured Equipment
                            </h2>
                            <p className="text-gray-600">
                                Top-rated equipment from trusted owners
                            </p>
                        </div>
                        <Link
                            to="/search"
                            className="hidden md:flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                        >
                            <span>View All</span>
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {featuredItems.slice(0, 4).map((item) => (
                            <Link
                                key={item._id}
                                to={`/items/${item._id}`}
                                className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow"
                            >
                                <div className="relative overflow-hidden rounded-t-xl">
                                    <img
                                        src={item.images?.[0] || '/api/placeholder/300/200'}
                                        alt={item.title}
                                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                                    />
                                    <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                                        Featured
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                                        {item.title}
                                    </h3>
                                    <div className="flex items-center space-x-2 text-sm text-gray-500 mb-3">
                                        <MapPin className="w-4 h-4" />
                                        <span>{item.location}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center space-x-1">
                                            <IndianRupee className="w-4 h-4 text-green-600" />
                                            <span className="font-bold text-green-600">
                                                ₹{item.price}/day
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-1">
                                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                            <span className="text-sm text-gray-600">
                                                {item.rating?.toFixed(1) || '4.5'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="text-center mt-8 md:hidden">
                        <Link
                            to="/search"
                            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
                        >
                            <span>View All Equipment</span>
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Why Choose Rent Local Gear?
                        </h2>
                        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                            We make equipment rental safe, simple, and affordable
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature, index) => (
                            <div key={index} className="text-center">
                                <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <feature.icon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-blue-600 text-white">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">
                        {isAuthenticated ? 'Start Renting Today!' : 'Ready to Get Started?'}
                    </h2>
                    <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                        {isAuthenticated 
                            ? 'Browse thousands of equipment options or list your own items for rent'
                            : 'Join thousands of Indians who trust us for their equipment rental needs'
                        }
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/search"
                                    className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                                >
                                    Browse Equipment
                                </Link>
                                <Link
                                    to="/add-item"
                                    className="bg-yellow-500 text-gray-900 px-8 py-4 rounded-lg font-semibold hover:bg-yellow-400 transition-colors"
                                >
                                    List Your Item
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/register"
                                    className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                                >
                                    Sign Up Free
                                </Link>
                                <Link
                                    to="/login"
                                    className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
                                >
                                    Login
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
