import React from 'react';

const LoadingSpinner = ({ size = 'md', text = 'Loading...', fullScreen = false }) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16'
    };

    const spinnerClass = sizeClasses[size] || sizeClasses.md;

    const content = (
        <div className="flex flex-col items-center justify-center space-y-4">
            <div className={`${spinnerClass} border-4 border-gray-200 border-t-4 border-t-blue-600 rounded-full animate-spin`}></div>
            {text && <p className="text-gray-600 font-medium">{text}</p>}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 bg-white bg-opalocation-90 flex items-center justify-center z-50">
                {content}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center py-8">
            {content}
        </div>
    );
};

export default LoadingSpinner;
