import React from 'react';
import { Link } from 'react-router-dom';
import { 
    Facebook, 
    Twitter, 
    Instagram, 
    Mail, 
    Phone, 
    MapPin,
    Heart 
} from 'lucide-react';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const category = [
        'Construction Equipment',
        'Electronics & Cameras',
        'Tools & Hardware',
        'Vehicles',
        'Sports Equipment',
        'Event Supplies'
    ];

    const cities = [
        'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 
        'Chennai', 'Pune', 'Ahmedabad', 'Kolkata'
    ];

    return (
        <footer className="bg-gray-900 text-white">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {/* Company Info */}
                    <div className="lg:col-span-1">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-lg">R</span>
                            </div>
                            <h3 className="text-xl font-bold">Rent Local Gear</h3>
                        </div>
                        <p className="text-gray-400 mb-4 text-sm">
                            India's premier equipment rental platform. Rent construction equipment, 
                            tools, electronics, and more from verified owners across major Indian cities.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                                <Facebook className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                                <Twitter className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                                <Instagram className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    {/* Popular category */}
                    <div>
                        <h4 className="font-semibold text-lg mb-4">Popular category</h4>
                        <ul className="space-y-2 text-sm">
                            {category.map((category, index) => (
                                <li key={index}>
                                    <Link 
                                        to={`/category/${category.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                                        className="text-gray-400 hover:text-white transition-colors"
                                    >
                                        {category}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Cities */}
                    <div>
                        <h4 className="font-semibold text-lg mb-4">Cities We Serve</h4>
                        <ul className="space-y-2 text-sm">
                            {cities.map((location, index) => (
                                <li key={index}>
                                    <Link 
                                        to={`/location/${location.toLowerCase()}`}
                                        className="text-gray-400 hover:text-white transition-colors"
                                    >
                                        {location}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact & Support */}
                    <div>
                        <h4 className="font-semibold text-lg mb-4">Contact & Support</h4>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center space-x-2">
                                <Phone className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-400">+91 80123 45678</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <a 
                                    href="mailto:support@rentlocalgear.com" 
                                    className="text-gray-400 hover:text-white transition-colors"
                                >
                                    support@rentlocalgear.com
                                </a>
                            </div>
                            <div className="flex items-start space-x-2">
                                <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                                <div className="text-gray-400">
                                    <p>123 Business Center</p>
                                    <p>Mumbai, Maharashtra 400001</p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div className="mt-6 space-y-2 text-sm">
                            <Link to="/about" className="block text-gray-400 hover:text-white transition-colors">
                                About Us
                            </Link>
                            <Link to="/how-it-works" className="block text-gray-400 hover:text-white transition-colors">
                                How It Works
                            </Link>
                            <Link to="/safety" className="block text-gray-400 hover:text-white transition-colors">
                                Safety Guidelines
                            </Link>
                            <Link to="/help" className="block text-gray-400 hover:text-white transition-colors">
                                Help Center
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="border-t border-gray-800 mt-8 pt-8">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        <div className="text-sm text-gray-400">
                            © {currentYear} Rent Local Gear. All rights reserved. 
                            <span className="ml-4 inline-flex items-center">
                                Made with <Heart className="h-4 w-4 text-red-500 mx-1" /> for India
                            </span>
                        </div>
                        <div className="flex space-x-6 text-sm">
                            <Link to="/rules" className="text-gray-400 hover:text-white transition-colors">
                                rules of Service
                            </Link>
                            <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">
                                Privacy Policy
                            </Link>
                            <Link to="/refund" className="text-gray-400 hover:text-white transition-colors">
                                Refund Policy
                            </Link>
                        </div>
                    </div>

                    {/* Payment Methods */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-400 mb-3">Secure payments powered by</p>
                        <div className="flex justify-center items-center space-x-4 text-xs text-gray-500">
                            <span className="bg-gray-800 px-3 py-1 rounded">UPI</span>
                            <span className="bg-gray-800 px-3 py-1 rounded">Cards</span>
                            <span className="bg-gray-800 px-3 py-1 rounded">Net Banking</span>
                            <span className="bg-gray-800 px-3 py-1 rounded">Wallets</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
