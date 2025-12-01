'use client';

import { AiOutlineLoading3Quarters } from 'react-icons/ai';

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    color?: string;
    text?: string;
}

export default function LoadingSpinner({
    size = 'md',
    color = 'text-[#06402B]',
    text
}: LoadingSpinnerProps) {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-10 h-10',
        xl: 'w-16 h-16',
    };

    return (
        <div className="flex flex-col items-center justify-center gap-3">
            <div className={`${sizeClasses[size]} ${color} animate-spin`}>
                <AiOutlineLoading3Quarters className="w-full h-full" />
            </div>
            {text && (
                <p className="text-gray-600 font-medium text-sm sm:text-base">{text}</p>
            )}
        </div>
    );
}