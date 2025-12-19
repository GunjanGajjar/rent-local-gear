import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
    Upload, X, Plus, MapPin, IndianRupee, 
    Package, Clock, Shield, AlertCircle,
    Camera, CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AddItem = () => {
    const { user, isOwner } = useAuth();
    const navigate = useNavigate();
    
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        price: '',
        location: {
            
            location: '',
            
        },
        features: [],
        condition: 'New',
        minDays: 1,
        maxDays: 30,
        availableFrom: '',
        availableTo: '',
        rules: '',
        deposit: ''
    });
    const [images, setImages] = useState([]);
    const [errors, setErrors] = useState({});

    const category = [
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
    ];

    const conditions = [
        { value: 'New', label: 'New' },
        { value: 'Like New', label: 'Like New' },
        { value: 'Good', label: 'Good - Minor wear' },
        { value: 'fair', label: 'Fair - Shows use' },
        
    ];

    const location = [
        'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune',
        'Ahmedabad', 'Kolkata', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur'
    ];

    if (!isOwner) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Owner Account Required</h2>
                    <p className="text-gray-600 mb-6">You need an owner account to list equipment</p>
                    <button
                        onClick={() => navigate('/profile')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                    >
                        Update Account Type
                    </button>
                </div>
            </div>
        );
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
        
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (images.length + files.length > 5) {
            toast.error('You can upload maximum 5 images');
            return;
        }

        files.forEach(file => {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image size should be less than 5MB');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                setImages(prev => [...prev, {
                    file,
                    preview: e.target.result,
                    id: Date.now() + Math.random()
                }]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (id) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const addFeature = () => {
        const feature = document.getElementById('newFeature').value.trim();
        if (feature && !formData.features.includes(feature)) {
            setFormData(prev => ({
                ...prev,
                features: [...prev.features, feature]
            }));
            document.getElementById('newFeature').value = '';
        }
    };

    const removeFeature = (index) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.filter((_, i) => i !== index)
        }));
    };

    const validateStep1 = () => {
        const newErrors = {};
        
        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.category) newErrors.category = 'Category is required';
        if (!formData.price || formData.price <= 0) {
            newErrors.price = 'Valid price is required';
        }
        if (images.length === 0) newErrors.images = 'At least one image is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        const newErrors = {};
        
        if (!formData.location.address.trim()) newErrors['location.address'] = 'Address is required';
        if (!formData.location.location) newErrors['location.location'] = 'location is required';
        if (!formData.location.pincode.trim()) newErrors['location.pincode'] = 'Pincode is required';
        if (!formData.availableFrom) newErrors.availableFrom = 'Available from date is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (step === 1 && validateStep1()) {
            setStep(2);
        } else if (step === 2 && validateStep2()) {
            setStep(3);
        }
    };

    const handleSubmit = async () => {
        if (!validateStep2()) return;

        setLoading(true);
        try {
            // Create FormData for file upload
            const uploadData = new FormData();
            
            // Append form data
            Object.keys(formData).forEach(key => {
                if (key === 'location') {
                    uploadData.append('location', formData.location.location);
                } else if (key === 'features') {
                    formData.features.forEach(feature => {
                        uploadData.append('features[]', feature);
                    });
                } else {
                    uploadData.append(key, formData[key]);
                }
            });
            uploadData.append('specifications', JSON.stringify(formData.specifications || {}));
uploadData.append('rules', JSON.stringify(formData.rules || []));
uploadData.append('insurance', JSON.stringify(formData.insurance || {}));


            // Append images
            images.forEach(image => {
                uploadData.append('images', image.file);
            });

            const response = await axios.post(`${API_BASE_URL}/items`, uploadData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            toast.success('Equipment listed successfully!');
            navigate(`/items/${response.data.item._id}`);
        } catch (error) {
            const message = error.response?.data?.error || 'Failed to list equipment';
            toast.error(message);
            console.error('Error creating item:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">List Your Equipment</h1>
                    <p className="text-gray-600 mt-2">Share your equipment and start earning</p>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center justify-center space-x-4 mb-8">
                    {[1, 2, 3].map((stepNumber) => (
                        <div key={stepNumber} className="flex items-center">
                            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                                step >= stepNumber ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                            }`}>
                                {step > stepNumber ? (
                                    <CheckCircle className="w-6 h-6" />
                                ) : (
                                    stepNumber
                                )}
                            </div>
                            {stepNumber < 3 && (
                                <div className={`w-12 h-1 mx-2 ${
                                    step > stepNumber ? 'bg-blue-600' : 'bg-gray-200'
                                }`}></div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-xl shadow-md">
                    {/* Step 1: Basic Information */}
                    {step === 1 && (
                        <div className="p-8">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
                            
                            <div className="space-y-6">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Equipment Title *
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder="e.g., Canon EOS R5 Camera, Drill Machine, Laptop"
                                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                            errors.title ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                    />
                                    {errors.title && (
                                        <p className="mt-1 text-red-600 text-sm flex items-center">
                                            <AlertCircle className="w-4 h-4 mr-1" />
                                            {errors.title}
                                        </p>
                                    )}
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category *
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                            errors.category ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                    >
                                        <option value="">Select a category</option>
                                        {category.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                    {errors.category && (
                                        <p className="mt-1 text-red-600 text-sm flex items-center">
                                            <AlertCircle className="w-4 h-4 mr-1" />
                                            {errors.category}
                                        </p>
                                    )}
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        rows={4}
                                        placeholder="Describe your equipment, its condition, specifications, and any special instructions"
                                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                            errors.description ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                    />
                                    {errors.description && (
                                        <p className="mt-1 text-red-600 text-sm flex items-center">
                                            <AlertCircle className="w-4 h-4 mr-1" />
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                {/* Price */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Price per Day (₹) *
                                        </label>
                                        <div className="relative">
                                            <IndianRupee className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                            <input
                                                type="number"
                                                name="price"
                                                value={formData.price}
                                                onChange={handleInputChange}
                                                placeholder="500"
                                                min="1"
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                    errors.price ? 'border-red-300' : 'border-gray-300'
                                                }`}
                                            />
                                        </div>
                                        {errors.price && (
                                            <p className="mt-1 text-red-600 text-sm flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                {errors.price}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Security Deposit (₹)
                                        </label>
                                        <div className="relative">
                                            <IndianRupee className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                            <input
                                                type="number"
                                                name="deposit"
                                                value={formData.deposit}
                                                onChange={handleInputChange}
                                                placeholder="1000"
                                                min="0"
                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                        <p className="mt-1 text-gray-500 text-sm">Optional - refundable deposit</p>
                                    </div>
                                </div>

                                {/* Images Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Photos * (Max 5)
                                    </label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                        <input
                                            type="file"
                                            id="images"
                                            multiple
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />
                                        <label htmlFor="images" className="cursor-pointer">
                                            <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                            <p className="text-gray-600">
                                                Click to upload photos or drag and drop
                                            </p>
                                            <p className="text-sm text-gray-500 mt-2">
                                                PNG, JPG up to 5MB each
                                            </p>
                                        </label>
                                    </div>
                                    
                                    {errors.images && (
                                        <p className="mt-1 text-red-600 text-sm flex items-center">
                                            <AlertCircle className="w-4 h-4 mr-1" />
                                            {errors.images}
                                        </p>
                                    )}

                                    {/* Image Previews */}
                                    {images.length > 0 && (
                                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-4">
                                            {images.map((image) => (
                                                <div key={image.id} className="relative group">
                                                    <img
                                                        src={image.preview}
                                                        alt="Preview"
                                                        className="w-full h-24 object-cover rounded-lg"
                                                    />
                                                    <button
                                                        onClick={() => removeImage(image.id)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opalocation-0 group-hover:opalocation-100 transition-opalocation"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Condition */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Condition
                                    </label>
                                    <select
                                        name="condition"
                                        value={formData.condition}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        {conditions.map(condition => (
                                            <option key={condition.value} value={condition.value}>
                                                {condition.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Location & Availability */}
                    {step === 2 && (
                        <div className="p-8">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Location & Availability</h2>
                            
                            <div className="space-y-6">
                                {/* Location */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Address *
                                        </label>
                                        <div className="relative">
                                            <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                            <input
                                                type="text"
                                                name="location.address"
                                                value={formData.location.address}
                                                onChange={handleInputChange}
                                                placeholder="Street address, building name, area"
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                    errors['location.address'] ? 'border-red-300' : 'border-gray-300'
                                                }`}
                                            />
                                        </div>
                                        {errors['location.address'] && (
                                            <p className="mt-1 text-red-600 text-sm flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                {errors['location.address']}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            location *
                                        </label>
                                        <select
                                            name="location.location"
                                            value={formData.location.location}
                                            onChange={handleInputChange}
                                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                errors['location.location'] ? 'border-red-300' : 'border-gray-300'
                                            }`}
                                        >
                                            <option value="">Select location</option>
                                            {location.map(location => (
                                                <option key={location} value={location}>{location}</option>
                                            ))}
                                        </select>
                                        {errors['location.location'] && (
                                            <p className="mt-1 text-red-600 text-sm flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                {errors['location.location']}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Pincode *
                                        </label>
                                        <input
                                            type="text"
                                            name="location.pincode"
                                            value={formData.location.pincode}
                                            onChange={handleInputChange}
                                            placeholder="400001"
                                            maxLength={6}
                                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                errors['location.pincode'] ? 'border-red-300' : 'border-gray-300'
                                            }`}
                                        />
                                        {errors['location.pincode'] && (
                                            <p className="mt-1 text-red-600 text-sm flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                {errors['location.pincode']}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Availability Dates */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Available From *
                                        </label>
                                        <input
                                            type="date"
                                            name="availableFrom"
                                            value={formData.availableFrom}
                                            onChange={handleInputChange}
                                            min={new Date().toISOString().split('T')[0]}
                                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                                                errors.availableFrom ? 'border-red-300' : 'border-gray-300'
                                            }`}
                                        />
                                        {errors.availableFrom && (
                                            <p className="mt-1 text-red-600 text-sm flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                {errors.availableFrom}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Available Until
                                        </label>
                                        <input
                                            type="date"
                                            name="availableTo"
                                            value={formData.availableTo}
                                            onChange={handleInputChange}
                                            min={formData.availableFrom || new Date().toISOString().split('T')[0]}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                        <p className="mt-1 text-gray-500 text-sm">Leave empty for ongoing availability</p>
                                    </div>
                                </div>

                                {/* Rental Duration Limits */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Minimum Rental Days
                                        </label>
                                        <input
                                            type="number"
                                            name="minDays"
                                            value={formData.minDays}
                                            onChange={handleInputChange}
                                            min="1"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Maximum Rental Days
                                        </label>
                                        <input
                                            type="number"
                                            name="maxDays"
                                            value={formData.maxDays}
                                            onChange={handleInputChange}
                                            min={formData.minDays || 1}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                {/* Features */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Key Features
                                    </label>
                                    <div className="flex space-x-2 mb-3">
                                        <input
                                            type="text"
                                            id="newFeature"
                                            placeholder="e.g., Wireless, Waterproof, High Resolution"
                                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                                        />
                                        <button
                                            type="button"
                                            onClick={addFeature}
                                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    {formData.features.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {formData.features.map((feature, index) => (
                                                <span
                                                    key={index}
                                                    className="inline-flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                                                >
                                                    {feature}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFeature(index)}
                                                        className="ml-2 text-blue-600 hover:text-blue-800"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: rules & Review */}
                    {step === 3 && (
                        <div className="p-8">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">rules & Review</h2>
                            
                            <div className="space-y-6">
                                {/* rules and Conditions */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Rental rules & Conditions
                                    </label>
                                    <textarea
                                        name="rules"
                                        value={formData.rules}
                                        onChange={handleInputChange}
                                        rows={4}
                                        placeholder="Special instructions, usage guidelines, pickup/return process, etc."
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                    <p className="mt-1 text-gray-500 text-sm">
                                        Optional - any specific rules users should know
                                    </p>
                                </div>

                                {/* Review Section */}
                                <div className="bg-gray-50 rounded-lg p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">Review Your Listing</h3>
                                    
                                    <div className="space-y-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Title:</span>
                                            <span className="font-medium">{formData.title}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Category:</span>
                                            <span className="font-medium">{formData.category}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Price per day:</span>
                                            <span className="font-medium text-green-600">₹{formData.price}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Location:</span>
                                            <span className="font-medium">{formData.location.location}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Images:</span>
                                            <span className="font-medium">{images.length} uploaded</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Features:</span>
                                            <span className="font-medium">{formData.features.length} added</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Important Notice */}
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <div className="flex items-start space-x-3">
                                        <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                                        <div>
                                            <h4 className="font-medium text-blue-900 mb-1">Safety & Quality Standards</h4>
                                            <p className="text-blue-700 text-sm">
                                                By listing your equipment, you agree to maintain it in good working condition 
                                                and ensure it meets safety standards. All listings are subject to our quality review.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="px-8 py-6 bg-gray-50 rounded-b-xl flex justify-between">
                        <button
                            onClick={() => step > 1 ? setStep(step - 1) : navigate('/dashboard')}
                            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                        >
                            {step === 1 ? 'Cancel' : 'Back'}
                        </button>
                        
                        {step < 3 ? (
                            <button
                                onClick={handleNext}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Next Step
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opalocation-50 flex items-center space-x-2"
                            >
                                {loading ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <Package className="w-4 h-4" />
                                        <span>List Equipment</span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddItem;
