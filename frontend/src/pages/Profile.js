import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { 
    User, Mail, Phone, MapPin, Calendar, 
    Camera, Edit, Save, X, Shield, Star,
    Eye, EyeOff, CheckCircle, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
    const { user, updateProfile } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        location: user?.location || '',
        role: user?.role || 'user',
        bio: user?.bio || ''
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const location = [
        'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune',
        'Ahmedabad', 'Kolkata', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur'
    ];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateProfile = () => {
        if (!formData.name.trim()) {
            toast.error('Name is required');
            return false;
        }
        if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
            toast.error('Valid email is required');
            return false;
        }
        if (formData.phone && !/^[6-9]\d{9}$/.test(formData.phone.replace(/\D/g, ''))) {
            toast.error('Please enter a valid 10-digit phone number');
            return false;
        }
        return true;
    };

    const handleSaveProfile = async () => {
        if (!validateProfile()) return;

        setLoading(true);
        try {
            const result = await updateProfile(formData);
            if (result.success) {
                setIsEditing(false);
            }
        } catch (error) {
            console.error('Error updating profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!passwordData.currentPassword) {
            toast.error('Current password is required');
            return;
        }
        if (passwordData.newPassword.length < 8) {
            toast.error('New password must be at least 8 characters');
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }

        setLoading(true);
        try {
            // In a real app, you'd call an API to change password
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
            setShowChangePassword(false);
            toast.success('Password changed successfully');
        } catch (error) {
            toast.error('Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || '',
            location: user?.location || '',
            role: user?.role || 'user',
            bio: user?.bio || ''
        });
        setIsEditing(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="relative">
                                    <div className="w-20 h-20 bg-white bg-opalocation-20 rounded-full flex items-center justify-center">
                                        <span className="text-white text-2xl font-bold">
                                            {user?.name?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <button className="absolute bottom-0 right-0 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600">
                                        <Camera className="w-4 h-4" />
                                    </button>
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
                                    <div className="flex items-center space-x-2 text-blue-100 mt-1">
                                        <span className="capitalize">{user?.role}</span>
                                        {user?.verified && (
                                            <CheckCircle className="w-4 h-4 text-green-300" />
                                        )}
                                    </div>
                                    <div className="flex items-center space-x-1 text-blue-100 mt-2">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span>{user?.rating?.toFixed(1) || '4.8'} rating</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex space-x-3">
                                {!isEditing ? (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="bg-white bg-opalocation-20 text-white px-4 py-2 rounded-lg hover:bg-opalocation-30 flex items-center space-x-2"
                                    >
                                        <Edit className="w-4 h-4" />
                                        <span>Edit Profile</span>
                                    </button>
                                ) : (
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={handleCancel}
                                            className="bg-white bg-opalocation-20 text-white px-4 py-2 rounded-lg hover:bg-opalocation-30 flex items-center space-x-2"
                                        >
                                            <X className="w-4 h-4" />
                                            <span>Cancel</span>
                                        </button>
                                        <button
                                            onClick={handleSaveProfile}
                                            disabled={loading}
                                            className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center space-x-2 disabled:opalocation-50"
                                        >
                                            {loading ? (
                                                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                            ) : (
                                                <Save className="w-4 h-4" />
                                            )}
                                            <span>Save</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Profile Content */}
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Personal Information */}
                            <div className="space-y-6">
                                <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
                                
                                <div className="space-y-4">
                                    {/* Name */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <div className="flex items-center space-x-2 text-gray-900">
                                                <User className="w-4 h-4 text-gray-500" />
                                                <span>{user?.name}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email Address
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <div className="flex items-center space-x-2 text-gray-900">
                                                <Mail className="w-4 h-4 text-gray-500" />
                                                <span>{user?.email}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Phone Number
                                        </label>
                                        {isEditing ? (
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                                placeholder="+91 98765 43210"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <div className="flex items-center space-x-2 text-gray-900">
                                                <Phone className="w-4 h-4 text-gray-500" />
                                                <span>{user?.phone || 'Not provided'}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* location */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            location
                                        </label>
                                        {isEditing ? (
                                            <select
                                                name="location"
                                                value={formData.location}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select your location</option>
                                                {location.map(location => (
                                                    <option key={location} value={location}>{location}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <div className="flex items-center space-x-2 text-gray-900">
                                                <MapPin className="w-4 h-4 text-gray-500" />
                                                <span>{user?.location || 'Not specified'}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Account Type */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Account Type
                                        </label>
                                        {isEditing ? (
                                            <select
                                                name="role"
                                                value={formData.role}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="user">user</option>
                                                <option value="owner">Equipment Owner</option>
                                            </select>
                                        ) : (
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 capitalize">
                                                {user?.role}
                                            </span>
                                        )}
                                    </div>

                                    {/* Bio */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Bio
                                        </label>
                                        {isEditing ? (
                                            <textarea
                                                name="bio"
                                                value={formData.bio}
                                                onChange={handleInputChange}
                                                rows={4}
                                                placeholder="Tell others about yourself..."
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="text-gray-900">
                                                {user?.bio || 'No bio provided'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Account Settings */}
                            <div className="space-y-6">
                                <h2 className="text-xl font-semibold text-gray-900">Account Settings</h2>
                                
                                {/* Account Stats */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="font-medium text-gray-900 mb-3">Account Statistics</h3>
                                    <div className="grid grid-cols-2 gap-4 text-center">
                                        <div>
                                            <div className="text-2xl font-bold text-blue-600">
                                                {user?.role === 'owner' ? '12' : '8'}
                                            </div>
                                            <div className="text-sm text-gray-600">
                                                {user?.role === 'owner' ? 'Items Listed' : 'Items Rented'}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-green-600">4.8</div>
                                            <div className="text-sm text-gray-600">Rating</div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-purple-600">
                                                {user?.role === 'owner' ? '45' : '23'}
                                            </div>
                                            <div className="text-sm text-gray-600">
                                                {user?.role === 'owner' ? 'Bookings' : 'Reviews'}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-orange-600">
                                                {new Date(user?.createdAt).getFullYear() || '2024'}
                                            </div>
                                            <div className="text-sm text-gray-600">Member Since</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Change Password */}
                                <div className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-medium text-gray-900">Password</h3>
                                        <button
                                            onClick={() => setShowChangePassword(!showChangePassword)}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            Change Password
                                        </button>
                                    </div>
                                    
                                    {showChangePassword && (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Current Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showPasswords.current ? 'text' : 'password'}
                                                        value={passwordData.currentPassword}
                                                        onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-10"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                                                        className="absolute right-3 top-2.5"
                                                    >
                                                        {showPasswords.current ? (
                                                            <EyeOff className="w-4 h-4 text-gray-400" />
                                                        ) : (
                                                            <Eye className="w-4 h-4 text-gray-400" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    New Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showPasswords.new ? 'text' : 'password'}
                                                        value={passwordData.newPassword}
                                                        onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-10"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                                                        className="absolute right-3 top-2.5"
                                                    >
                                                        {showPasswords.new ? (
                                                            <EyeOff className="w-4 h-4 text-gray-400" />
                                                        ) : (
                                                            <Eye className="w-4 h-4 text-gray-400" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Confirm New Password
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showPasswords.confirm ? 'text' : 'password'}
                                                        value={passwordData.confirmPassword}
                                                        onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-10"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                                                        className="absolute right-3 top-2.5"
                                                    >
                                                        {showPasswords.confirm ? (
                                                            <EyeOff className="w-4 h-4 text-gray-400" />
                                                        ) : (
                                                            <Eye className="w-4 h-4 text-gray-400" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <div className="flex space-x-3">
                                                <button
                                                    onClick={() => setShowChangePassword(false)}
                                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleChangePassword}
                                                    disabled={loading}
                                                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opalocation-50"
                                                >
                                                    {loading ? 'Updating...' : 'Update Password'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Verification Status */}
                                <div className="border border-gray-200 rounded-lg p-4">
                                    <h3 className="font-medium text-gray-900 mb-3">Verification Status</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <Mail className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm">Email Verification</span>
                                            </div>
                                            <CheckCircle className="w-5 h-5 text-green-500" />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <Phone className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm">Phone Verification</span>
                                            </div>
                                            {user?.phoneVerified ? (
                                                <CheckCircle className="w-5 h-5 text-green-500" />
                                            ) : (
                                                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                                    Verify
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <Shield className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm">ID Verification</span>
                                            </div>
                                            {user?.idVerified ? (
                                                <CheckCircle className="w-5 h-5 text-green-500" />
                                            ) : (
                                                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                                    Verify
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Danger Zone */}
                                <div className="border border-red-200 rounded-lg p-4">
                                    <h3 className="font-medium text-red-900 mb-3">Danger Zone</h3>
                                    <div className="space-y-3">
                                        <button className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded border border-red-200">
                                            Deactivate Account
                                        </button>
                                        <button className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded border border-red-200">
                                            Delete Account
                                        </button>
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

export default Profile;
