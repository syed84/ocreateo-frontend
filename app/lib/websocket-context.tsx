'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './auth-context';
import { useAlert } from './alert-context';

interface WebSocketContextType {
    socket: Socket | null;
    isConnected: boolean;
    connectionInfo: any;
    events: WebSocketEvent[];
    clearEvents: () => void;
}

interface WebSocketEvent {
    id: string;
    type: string;
    data: any;
    timestamp: Date;
}

const WebSocketContext = createContext<WebSocketContextType>({
    socket: null,
    isConnected: false,
    connectionInfo: null,
    events: [],
    clearEvents: () => { },
});

export function WebSocketProvider({ children }: { children: ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [connectionInfo, setConnectionInfo] = useState<any>(null);
    const [events, setEvents] = useState<WebSocketEvent[]>([]);
    const { user } = useAuth();
    const { showAlert } = useAlert();

    useEffect(() => {
        if (!user) {
            // Disconnect if user logs out
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
                setConnectionInfo(null);
            }
            return;
        }

        // Get token from localStorage
        const token = localStorage.getItem('token');
        if (!token) return;

        // Connect to WebSocket server
        const serverUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3000';

        const newSocket = io(serverUrl, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        // Connection events
        newSocket.on('connect', () => {
            setIsConnected(true);
            console.log('✅ WebSocket connected');
        });

        newSocket.on('connected', (data) => {
            setConnectionInfo(data);
            showAlert('success', `WebSocket connected as ${data.email}`);
            addEvent('connected', data);
        });

        newSocket.on('disconnect', (reason) => {
            setIsConnected(false);
            setConnectionInfo(null);
            console.log('⚫ WebSocket disconnected:', reason);
        });

        newSocket.on('connect_error', (error) => {
            console.error('❌ WebSocket connection error:', error);
            showAlert('error', 'WebSocket connection failed');
        });

        // Task events
        newSocket.on('newTask', (data) => {
            addEvent('newTask', data);
            showAlert('info', `New task created: ${data.task?.title || 'Unknown'}`);
        });

        newSocket.on('taskUpdated', (data) => {
            addEvent('taskUpdated', data);
            showAlert('info', `Task updated: ${data.task?.title || 'Unknown'}`);
        });

        newSocket.on('taskDeleted', (data) => {
            addEvent('taskDeleted', data);
            showAlert('info', 'Task deleted');
        });

        newSocket.on('taskCompleted', (data) => {
            addEvent('taskCompleted', data);
            showAlert('success', `Task completed: ${data.task?.title || 'Unknown'}`);
        });

        newSocket.on('taskReminders', (data) => {
            addEvent('taskReminders', data);
            showAlert('info', `${data.count} task reminder(s) sent`);
        });

        newSocket.on('testBroadcast', (data) => {
            addEvent('testBroadcast', data);
            showAlert('info', 'Test broadcast received');
        });

        setSocket(newSocket);

        // Cleanup
        return () => {
            newSocket.disconnect();
            setSocket(null);
            setIsConnected(false);
            setConnectionInfo(null);
        };
    }, [user]);

    const addEvent = (type: string, data: any) => {
        const event: WebSocketEvent = {
            id: Date.now().toString() + Math.random(),
            type,
            data,
            timestamp: new Date(),
        };
        setEvents((prev) => [event, ...prev].slice(0, 100)); // Keep last 100 events
    };

    const clearEvents = () => {
        setEvents([]);
    };

    return (
        <WebSocketContext.Provider value={{ socket, isConnected, connectionInfo, events, clearEvents }}>
            {children}
        </WebSocketContext.Provider>
    );
}

export const useWebSocket = () => useContext(WebSocketContext);