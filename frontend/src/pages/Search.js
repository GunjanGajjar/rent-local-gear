import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
    Search, Filter, MapPin, Star, IndianRupee, 
    Grid, List, SlidersHorizontal, ChevronDown,
    Calendar, Clock, Eye, Heart
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const SearchPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('grid');
    const [showFilters, setShowFilters] = useState(false);
    
    const [filters, setFilters] = useState({
        query: searchParams.get('q') || '',
        category: searchParams.get('category') || '',
        location: searchParams.get('location') || '',
        minPrice: '',
        maxPrice: '',
        sortBy: 'relevance',
        availability: 'all'
    });

    const [category] = useState([
        'Construction Equipment',
            'Electronics & Cameras',
            'Tools & Hardware',
            'Vehicles',
            'Home & Garden',
            'Sports Equipment',
            'Event Supplies',
            'Medical Equipment',
            'Musical Instruments',
            'Furniture'
    ]);

    const [cities] = useState([
        'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune',
        'Ahmedabad', 'Kolkata', 'Jaipur', 'Lucknow'
    ]);

    useEffect(() => {
        fetchItems();
    }, [searchParams]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            
            if (filters.query) params.append('q', filters.query);
            if (filters.category) params.append('category', filters.category);
            if (filters.location) params.append('location', filters.location);
            if (filters.minPrice) params.append('minPrice', filters.minPrice);
            if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
            if (filters.sortBy) params.append('sortBy', filters.sortBy);
            if (filters.availability !== 'all') params.append('availability', filters.availability);

            const response = await axios.get(`${API_BASE_URL}/items/search?${params.toString()}`);
            setItems(response.data.items || []);
        } catch (error) {
            console.error('Error fetching items:', error);
            setItems([]);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        
        // Update URL params
        const newParams = new URLSearchParams();
        Object.entries(newFilters).forEach(([k, v]) => {
            if (v && v !== 'all' && v !== 'relevance') {
                newParams.set(k, v);
            }
        });
        setSearchParams(newParams);
    };

    const clearFilters = () => {
        const clearedFilters = {
            query: '',
            category: '',
            location: '',
            minPrice: '',
            maxPrice: '',
            sortBy: 'relevance',
            availability: 'all'
        };
        setFilters(clearedFilters);
        setSearchParams({});
    };

    const ItemCard = ({ item, viewMode }) => (
        <Link
            to={`/items/${item._id}`}
            className={`group bg-white rounded-xl shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1 ${
                viewMode === 'list' ? 'flex' : 'block'
            }`}
        >
            <div className={`relative overflow-hidden ${
                viewMode === 'list' ? 'w-48 flex-shrink-0' : 'w-full'
            }`}>
                <img
                    src={item.images?.[0] || '/api/placeholder/300/200'}
                    alt={item.title}
                    className={`object-cover group-hover:scale-105 transition-transform ${
                        viewMode === 'list' ? 'w-full h-full rounded-l-xl' : 'w-full h-48 rounded-t-xl'
                    }`}
                />
                <div className="absolute top-4 left-4">
                    <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Available
                    </span>
                </div>
                <div className="absolute top-4 right-4">
                    <button className="p-2 bg-white bg-opalocation-90 rounded-full hover:bg-opalocation-100 transition-all">
                        <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
                    </button>
                </div>
            </div>
            
            <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 text-lg group-hover:text-blue-600 transition-colors line-clamp-2">
                        {item.title}
                    </h3>
                    <div className="flex items-center space-x-1 ml-2">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm text-gray-600 font-medium">
                            {item.rating?.toFixed(1) || '4.5'}
                        </span>
                    </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {item.description}
                </p>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{item.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{item.views || 0} views</span>
                    </div>
                </div>
                
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-1">
                        <IndianRupee className="w-5 h-5 text-green-600" />
                        <span className="font-bold text-green-600 text-lg">
                            ₹{item.price}
                        </span>
                        <span className="text-gray-500 text-sm">/day</span>
                    </div>
                    <div className="text-sm text-gray-500">
                        by {item.owner?.name}
                    </div>
                </div>
                
                <div className="mt-4 flex space-x-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {item.category}
                    </span>
                    {item.features?.slice(0, 2).map((feature, index) => (
                        <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                        >
                            {feature}
                        </span>
                    ))}
                </div>
            </div>
        </Link>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Search Header */}
            <div className="bg-white border-b sticky top-16 z-40">
                <div className="container mx-auto px-4 py-6">
                    {/* Search Bar */}
                    <div className="flex flex-col md:flex-row gap-4 mb-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search equipment, tools, cameras..."
                                value={filters.query}
                                onChange={(e) => handleFilterChange('query', e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && fetchItems()}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <button
                            onClick={fetchItems}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                            Search
                        </button>
                    </div>

                    {/* Quick Filters */}
                    <div className="flex flex-wrap gap-3 mb-4">
                        <select
                            value={filters.category}
                            onChange={(e) => handleFilterChange('category', e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All category</option>
                            {category.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>

                        <select
                            value={filters.location}
                            onChange={(e) => handleFilterChange('location', e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Cities</option>
                            {cities.map(location => (
                                <option key={location} value={location}>{location}</option>
                            ))}
                        </select>

                        <select
                            value={filters.sortBy}
                            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="relevance">Most Relevant</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="rating">Highest Rated</option>
                            <option value="newest">Newest First</option>
                        </select>

                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            <SlidersHorizontal className="w-4 h-4" />
                            <span>More Filters</span>
                        </button>
                    </div>

                    {/* Advanced Filters */}
                    {showFilters && (
                        <div className="bg-gray-50 p-4 rounded-lg border">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Min Price (₹/day)
                                    </label>
                                    <input
                                        type="number"
                                        value={filters.minPrice}
                                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        placeholder="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Max Price (₹/day)
                                    </label>
                                    <input
                                        type="number"
                                        value={filters.maxPrice}
                                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                        placeholder="10000"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Availability
                                    </label>
                                    <select
                                        value={filters.availability}
                                        onChange={(e) => handleFilterChange('availability', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    >
                                        <option value="all">All Items</option>
                                        <option value="available">Available Now</option>
                                        <option value="upcoming">Available Soon</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end space-x-3">
                                <button
                                    onClick={clearFilters}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                >
                                    Clear All
                                </button>
                                <button
                                    onClick={() => {
                                        fetchItems();
                                        setShowFilters(false);
                                    }}
                                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Results Header */}
                    <div className="flex justify-between items-center">
                        <div className="text-gray-600">
                            {loading ? 'Searching...' : `${items.length} results found`}
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
                            >
                                <Grid className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
                            >
                                <List className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="container mx-auto px-4 py-8">
                {loading ? (
                    <LoadingSpinner text="Searching for equipment..." />
                ) : items.length > 0 ? (
                    <div className={`${
                        viewMode === 'grid' 
                            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
                            : 'space-y-6'
                    }`}>
                        {items.map((item) => (
                            <ItemCard key={item._id} item={item} viewMode={viewMode} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-6">
                            <Search className="w-12 h-12 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
                        <p className="text-gray-600 mb-6 max-w-md mx-auto">
                            We couldn't find any equipment matching your search. Try adjusting your filters or search rules.
                        </p>
                        <button
                            onClick={clearFilters}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Clear All Filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchPage;
