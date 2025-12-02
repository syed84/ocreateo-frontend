'use client';

import { useEffect } from 'react';
import { IoCheckmarkCircle, IoCloseCircle, IoInformationCircle, IoClose } from 'react-icons/io5';

interface AlertProps {
  type: 'success' | 'error' | 'info';
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function Alert({ type, message, onClose, duration = 5000 }: AlertProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const configs = {
    success: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-500',
      textColor: 'text-green-800',
      icon: <IoCheckmarkCircle className="w-6 h-6 text-green-600" />,
    },
    error: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-500',
      textColor: 'text-red-800',
      icon: <IoCloseCircle className="w-6 h-6 text-red-600" />,
    },
    info: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-800',
      icon: <IoInformationCircle className="w-6 h-6 text-blue-600" />,
    },
  };

  const config = configs[type];

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in max-w-sm w-full mx-4 sm:mx-0">
      <div className={`${config.bgColor} ${config.borderColor} ${config.textColor} border-l-4 p-4 rounded-lg shadow-lg flex items-start gap-3`}>
        <div className="flex-shrink-0 mt-0.5">
          {config.icon}
        </div>
        <p className="flex-1 text-sm font-medium">{message}</p>
        <button
          onClick={onClose}
          className="flex-shrink-0 cursor-pointer hover:opacity-70 transition-opacity"
        >
          <IoClose className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}