'use client';

import { useState } from 'react';
import { useWebSocket } from '../lib/websocket-context';
import Button from './Button';
import Modal from './Modal';
import {
    MdWifi,
    MdWifiOff,
    MdDelete,
    MdExpandMore,
    MdExpandLess,
    MdCircle,
    MdInfo
} from 'react-icons/md';

export default function WebSocketMonitor() {
    const { isConnected, connectionInfo, events, clearEvents } = useWebSocket();
    const [isOpen, setIsOpen] = useState(false);
    const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());

    const toggleExpand = (eventId: string) => {
        const newExpanded = new Set(expandedEvents);
        if (newExpanded.has(eventId)) {
            newExpanded.delete(eventId);
        } else {
            newExpanded.add(eventId);
        }
        setExpandedEvents(newExpanded);
    };

    const getEventColor = (type: string) => {
        const colors: { [key: string]: string } = {
            connected: 'border-green-500 bg-green-50',
            newTask: 'border-blue-500 bg-blue-50',
            taskUpdated: 'border-yellow-500 bg-yellow-50',
            taskDeleted: 'border-red-500 bg-red-50',
            taskCompleted: 'border-emerald-500 bg-emerald-50',
            taskReminders: 'border-purple-500 bg-purple-50',
            pong: 'border-gray-500 bg-gray-50',
        };
        return colors[type] || 'border-gray-300 bg-white';
    };

    const getEventIcon = (type: string) => {
        const icons: { [key: string]: string } = {
            connected: '✅',
            newTask: '🆕',
            taskUpdated: '📝',
            taskDeleted: '🗑️',
            taskCompleted: '✓',
            taskReminders: '⏰',
            pong: '🏓',
        };
        return icons[type] || '📡';
    };

    return (
        <>
            {/* Floating Status Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 z-40 p-4 rounded-full shadow-2xl transition-all hover:scale-110 cursor-pointer ${isConnected
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                        : 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700'
                    }`}
                title="WebSocket Monitor"
            >
                <div className="relative">
                    {isConnected ? (
                        <MdWifi className="w-7 h-7 text-white" />
                    ) : (
                        <MdWifiOff className="w-7 h-7 text-white" />
                    )}
                    {events.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {events.length > 9 ? '9+' : events.length}
                        </span>
                    )}
                    {isConnected && (
                        <MdCircle className="absolute -bottom-1 -right-1 w-3 h-3 text-green-400 animate-pulse" />
                    )}
                </div>
            </button>

            {/* Monitor Modal */}
            <Modal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                title="WebSocket Monitor"
                size="xl"
            >
                <div className="space-y-6">
                    {/* Connection Status */}
                    <div className={`p-4 rounded-xl flex items-center gap-3 ${isConnected
                            ? 'bg-green-50 border-2 border-green-500'
                            : 'bg-red-50 border-2 border-red-500'
                        }`}>
                        {isConnected ? (
                            <MdWifi className="w-6 h-6 text-green-600" />
                        ) : (
                            <MdWifiOff className="w-6 h-6 text-red-600" />
                        )}
                        <div className="flex-1">
                            <h3 className={`font-bold ${isConnected ? 'text-green-800' : 'text-red-800'}`}>
                                {isConnected ? 'Connected' : 'Disconnected'}
                            </h3>
                            {connectionInfo && (
                                <p className="text-sm text-gray-600 mt-1">
                                    Socket ID: {connectionInfo.socketId}
                                </p>
                            )}
                        </div>
                        {isConnected && (
                            <MdCircle className="w-3 h-3 text-green-500 animate-pulse" />
                        )}
                    </div>

                    {/* Connection Info */}
                    {connectionInfo && (
                        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <MdInfo className="w-5 h-5 text-blue-600" />
                                <h3 className="font-bold text-blue-900">Connection Details</h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                <div>
                                    <span className="font-semibold text-gray-700">Email:</span>
                                    <p className="text-gray-900">{connectionInfo.email}</p>
                                </div>
                                <div>
                                    <span className="font-semibold text-gray-700">Role:</span>
                                    <p className="text-gray-900 capitalize">{connectionInfo.role}</p>
                                </div>
                                <div>
                                    <span className="font-semibold text-gray-700">Rooms:</span>
                                    <p className="text-gray-900">{connectionInfo.rooms?.join(', ')}</p>
                                </div>
                                <div>
                                    <span className="font-semibold text-gray-700">Connected At:</span>
                                    <p className="text-gray-900">
                                        {new Date(connectionInfo.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Events Section */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg text-gray-800">
                                Events ({events.length})
                            </h3>
                            {events.length > 0 && (
                                <Button
                                    onClick={clearEvents}
                                    variant="danger"
                                    size="sm"
                                    icon={<MdDelete className="w-4 h-4" />}
                                >
                                    Clear All
                                </Button>
                            )}
                        </div>

                        {events.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-xl">
                                <MdWifi className="w-16 h-16 mx-auto text-gray-300 mb-3" />
                                <p className="text-gray-500">No events yet. Waiting for WebSocket activity...</p>
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                                {events.map((event) => {
                                    const isExpanded = expandedEvents.has(event.id);
                                    return (
                                        <div
                                            key={event.id}
                                            className={`border-l-4 rounded-lg p-4 ${getEventColor(event.type)}`}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <span className="text-2xl flex-shrink-0">{getEventIcon(event.type)}</span>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-bold text-gray-800 capitalize">
                                                            {event.type.replace(/([A-Z])/g, ' $1').trim()}
                                                        </h4>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {event.timestamp.toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => toggleExpand(event.id)}
                                                    className="flex-shrink-0 p-2 hover:bg-white rounded-lg transition-colors cursor-pointer"
                                                >
                                                    {isExpanded ? (
                                                        <MdExpandLess className="w-5 h-5" />
                                                    ) : (
                                                        <MdExpandMore className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </div>

                                            {isExpanded && (
                                                <div className="mt-3 bg-white rounded-lg p-3 border border-gray-200">
                                                    <pre className="text-xs overflow-x-auto whitespace-pre-wrap break-words text-gray-700">
                                                        {JSON.stringify(event.data, null, 2)}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </Modal>
        </>
    );
}