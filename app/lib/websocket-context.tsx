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
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
                setConnectionInfo(null);
            }
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) return;

        const serverUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3000';

        const newSocket = io(serverUrl, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        newSocket.on('connect', () => {
            setIsConnected(true);
            console.log('✅ WebSocket connected');
        });

        newSocket.on('connected', (data) => {
            setConnectionInfo(data);
            console.log('✅ Connected as:', data.email, '| Role:', data.role);
            addEvent('connected', data);
        });

        newSocket.on('disconnect', (reason) => {
            setIsConnected(false);
            setConnectionInfo(null);
            console.log('⚫ WebSocket disconnected:', reason);
        });

        newSocket.on('connect_error', (error) => {
            console.error('❌ WebSocket connection error:', error);
        });
        // newSocket.on('connect_error', (error) => {
        //     console.error('❌ WebSocket connection error:', error);
        //     if (error?.message) {
        //         showAlert('error',`WebSocket connection failed!`);
        //     }
        // });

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

        // User-specific task reminders
        newSocket.on('userTaskReminders', (data) => {
            console.log('📬 Received user task reminders:', data);
            addEvent('taskReminders', data);

            const count = data.count || 0;
            if (count > 0) {
                showAlert('info', `⏰ You have ${count} pending task(s) that need attention!`);

                // Play notification sound (optional)
                if (typeof window !== 'undefined' && 'Notification' in window) {
                    if (Notification.permission === 'granted') {
                        new Notification('Task Reminders', {
                            body: `You have ${count} incomplete task(s) requiring attention`,
                            icon: '/notification-icon.png',
                            tag: 'task-reminder',
                        });
                    }
                }
            }
        });

        // Admin task reminders summary
        newSocket.on('adminTaskReminders', (data) => {
            console.log('📊 Received admin task reminders:', data);
            
            // Transform admin data to match component expectations
            const transformedData = {
                message: data.message,
                count: data.summary?.totalTasks || 0,
                tasks: data.allTasks || [],
                thresholdHours: data.summary?.thresholdHours,
                timestamp: data.timestamp,
                summary: data.summary,
                userSummaries: data.userSummaries,
            };
            
            addEvent('taskReminders', transformedData);

            const count = data.summary?.totalTasks || 0;
            if (count > 0) {
                showAlert('info', `📊 ${count} incomplete task(s) from ${data.summary?.totalUsers || 0} user(s) need attention`);

                if (typeof window !== 'undefined' && 'Notification' in window) {
                    if (Notification.permission === 'granted') {
                        new Notification('Admin: Task Reminders', {
                            body: `${count} tasks from ${data.summary?.totalUsers || 0} users need attention`,
                            icon: '/notification-icon.png',
                            tag: 'admin-task-reminder',
                        });
                    }
                }
            }
        });

        newSocket.on('testBroadcast', (data) => {
            addEvent('testBroadcast', data);
            showAlert('info', 'Test broadcast received');
        });

        newSocket.on('pong', (data) => {
            addEvent('pong', data);
        });

        setSocket(newSocket);

        // Request notification permission
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }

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
        setEvents((prev) => [event, ...prev].slice(0, 100));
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