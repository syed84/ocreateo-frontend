'use client';

import { useState } from 'react';
import { useWebSocket } from '../lib/websocket-context';
import { useAuth } from '../lib/auth-context';
import Button from './Button';
import Modal from './Modal';
import {
    MdWifi,
    MdWifiOff,
    MdDelete,
    MdExpandMore,
    MdExpandLess,
    MdCircle,
    MdInfo,
    MdNotifications,
    MdPerson,
    MdWarning,
    MdCheckCircle
} from 'react-icons/md';

interface TaskReminder {
    taskId: string;
    userId?: string;
    userEmail?: string;
    title: string;
    description: string;
    createdAt: string;
    age: string;
    daysOld: number;
}

export default function WebSocketMonitor() {
    const { isConnected, connectionInfo, events, clearEvents } = useWebSocket();
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());
    const [showTaskRemindersModal, setShowTaskRemindersModal] = useState(false);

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
            taskReminders: 'border-orange-500 bg-orange-50',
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

    const getPriorityColor = (daysOld: number) => {
        if (daysOld >= 5) return 'border-red-500 bg-red-50';
        if (daysOld >= 3) return 'border-orange-500 bg-orange-50';
        if (daysOld >= 1) return 'border-yellow-500 bg-yellow-50';
        return 'border-blue-300 bg-blue-50';
    };

    const getPriorityLabel = (daysOld: number) => {
        if (daysOld >= 5) return { text: 'URGENT', color: 'bg-red-100 text-red-700', icon: '🔴' };
        if (daysOld >= 3) return { text: 'HIGH', color: 'bg-orange-100 text-orange-700', icon: '🟠' };
        if (daysOld >= 1) return { text: 'MEDIUM', color: 'bg-yellow-100 text-yellow-700', icon: '🟡' };
        return { text: 'NEW', color: 'bg-blue-100 text-blue-700', icon: '🔵' };
    };

    // Group tasks by user (for admin view)
    const groupTasksByUser = (tasks: TaskReminder[]) => {
        const grouped: { [email: string]: TaskReminder[] } = {};
        tasks.forEach(task => {
            const email = task.userEmail || 'Unknown User';
            if (!grouped[email]) {
                grouped[email] = [];
            }
            grouped[email].push(task);
        });
        return grouped;
    };

    // Find task reminder events
    const reminderEvents = events.filter(e => e.type === 'taskReminders');
    const latestReminderEvent = reminderEvents.length > 0 ? reminderEvents[0] : null;

    // // For users: filter to show only their tasks
    // const getUserTasks = () => {
    //     if (!latestReminderEvent?.data?.tasks) return [];

    //     // Admin sees all tasks
    //     if (user?.role === 'admin') return latestReminderEvent.data.tasks;

    //     // Regular users see only their tasks
    //     return latestReminderEvent.data.tasks.filter((task: TaskReminder) =>
    //         task.userEmail === user?.email || task.userId === user?.userId
    //     );
    // };

    // For users: filter to show only their tasks
        const getUserTasks = () => {
            if (!latestReminderEvent?.data?.tasks) return [];

            // Admin sees all tasks
            if (user?.role === 'admin') return latestReminderEvent.data.tasks;

            // If tasks have userEmail/userId, filter; otherwise, return all (userTaskReminders)
            const tasks = latestReminderEvent.data.tasks;
            if (tasks.length > 0 && (tasks[0].userEmail || tasks[0].userId)) {
                return tasks.filter((task: TaskReminder) =>
                    task.userEmail === user?.email || task.userId === user?.userId
                );
            }
            // If no userEmail/userId, assume all tasks are for this user
            return tasks;
        };


    const userTasks = getUserTasks();
    const hasReminders = userTasks.length > 0;
    const reminderCount = userTasks.length;

    console.log('🔍 WebSocketMonitor State:', {
        isAdmin: user?.role === 'admin',
        userEmail: user?.email,
        totalEvents: events.length,
        reminderEvents: reminderEvents.length,
        userTasks: userTasks.length,
        hasReminders,
        latestEventData: latestReminderEvent?.data
    });

    return (
        <>
            {/* Floating Status Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 cursor-pointer right-6 z-40 p-4 rounded-full shadow-2xl transition-all hover:scale-110 cursor-pointer ${hasReminders
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 animate-pulse'
                    : isConnected
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                        : 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700'
                    }`}
                title={hasReminders ? `WebSocket Monitor - ${reminderCount} Task Reminder(s)` : "WebSocket Monitor"}
            >
                <div className="relative">
                    {hasReminders ? (
                        <MdNotifications className="w-7 h-7 text-white" />
                    ) : isConnected ? (
                        <MdWifi className="w-7 h-7 text-white" />
                    ) : (
                        <MdWifiOff className="w-7 h-7 text-white" />
                    )}
                    {events.length > 0 && (
                        <span className={`absolute -top-2 -right-2 ${hasReminders ? 'bg-white text-orange-600' : 'bg-red-500 text-white'} text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 ${hasReminders ? 'border-orange-500' : 'border-white'}`}>
                            {events.length > 9 ? '9+' : events.length}
                        </span>
                    )}
                    {isConnected && !hasReminders && (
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

                    {/* Task Reminders Alert */}
                    {hasReminders && (
                        <div className="bg-gradient-to-r from-orange-500 to-red-500  rounded-xl p-4 animate-pulse">
                            <div className="flex items-center justify-between gap-4 mb-3">
                                <div className="flex items-center gap-2">
                                    <MdNotifications className="w-6 h-6" />
                                    <h3 className="font-bold text-lg">
                                        {user?.role === 'admin' ? 'Task Reminders (All Users)' : 'Your Task Reminders'}
                                    </h3>
                                </div>
                                <Button
                                    onClick={() => setShowTaskRemindersModal(true)}
                                    variant="outline"
                                    size="sm"
                                    className="!bg-white !cursor-pointer !bg-opacity-20  !border-white hover:!bg-black"
                                >
                                    View Details
                                </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white bg-opacity-20 rounded-lg p-3">
                                    <span className="text-xs font-medium opacity-90">
                                        {user?.role === 'admin' ? 'Total Tasks' : 'Your Tasks'}
                                    </span>
                                    <p className="text-2xl font-bold mt-1">{reminderCount}</p>
                                </div>
                                {user?.role === 'admin' && latestReminderEvent?.data?.summary && (
                                    <div className="bg-white bg-opacity-20 rounded-lg p-3">
                                        <span className="text-xs font-medium opacity-90">Users Affected</span>
                                        <p className="text-2xl font-bold mt-1">
                                            {latestReminderEvent.data.summary.totalUsers || new Set(latestReminderEvent.data.tasks.map((t: TaskReminder) => t.userEmail)).size}
                                        </p>
                                    </div>
                                )}
                                {user?.role !== 'admin' && (
                                    <div className="bg-white bg-opacity-20 rounded-lg p-3">
                                        <span className="text-xs font-medium opacity-90">Oldest Task</span>
                                        <p className="text-2xl font-bold mt-1">
                                            {Math.max(...userTasks.map((t: TaskReminder) => t.daysOld || 0))}d
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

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
                                {hasReminders && (
                                    <span className="ml-2 text-orange-600">
                                        • {reminderCount} Task Reminder(s)
                                    </span>
                                )}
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
                                    const isReminder = event.type === 'taskReminders';
                                    return (
                                        <div
                                            key={event.id}
                                            className={`border-l-4 rounded-lg p-4 ${getEventColor(event.type)} ${isReminder ? 'ring-2 ring-orange-300' : ''
                                                }`}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <span className="text-2xl flex-shrink-0">{getEventIcon(event.type)}</span>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="font-bold text-gray-800 capitalize">
                                                                {event.type.replace(/([A-Z])/g, ' $1').trim()}
                                                            </h4>
                                                            {isReminder && (
                                                                <span className="bg-orange-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                                                                    REMINDER
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {event.timestamp.toLocaleString()}
                                                        </p>
                                                        {isReminder && event.data?.count && (
                                                            <p className="text-xs font-bold text-orange-700 mt-1">
                                                                {user?.role === 'admin'
                                                                    ? `${event.data.count} tasks • ${event.data.message}`
                                                                    : `${reminderCount} of your tasks need attention`}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => toggleExpand(event.id)}
                                                    className="flex-shrink-0 p-2 hover:bg-white cursor-pointer rounded-lg transition-colors cursor-pointer"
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

            {/* Task Reminders Detail Modal */}
            <Modal
                isOpen={showTaskRemindersModal}
                onClose={() => setShowTaskRemindersModal(false)}
                title={user?.role === 'admin' ? '📊 Task Reminders - All Users' : '⏰ Your Task Reminders'}
                size="xl"
            >
                {hasReminders && latestReminderEvent?.data ? (
                    <div className="space-y-4">
                        {/* Header Alert */}
                        <div className={`${user?.role === 'admin' ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-gradient-to-r from-orange-500 to-red-500'}  rounded-xl p-4`}>
                            <div className="flex items-center gap-2 mb-3">
                                <MdWarning className="w-6 h-6" />
                                <h3 className="font-bold text-lg">
                                    {user?.role === 'admin' ? 'System-Wide Summary' : 'Attention Required!'}
                                </h3>
                            </div>
                            {user?.role !== 'admin' && (
                                <p className="text-sm opacity-90 mb-3">
                                    You have <strong>{reminderCount}</strong> incomplete task(s) that need your attention.
                                    {latestReminderEvent.data.thresholdHours && (
                                        <span> These tasks have been pending for more than <strong>{latestReminderEvent.data.thresholdHours} hours</strong>.</span>
                                    )}
                                </p>
                            )}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="bg-white bg-opacity-20 rounded-lg p-3">
                                    <span className="text-xs font-medium opacity-90">
                                        {user?.role === 'admin' ? 'Total Tasks' : 'Your Tasks'}
                                    </span>
                                    <p className="text-2xl font-bold mt-1">
                                        {user?.role === 'admin' ? (latestReminderEvent.data.summary?.totalTasks || latestReminderEvent.data.count) : reminderCount}
                                    </p>
                                </div>
                                {user?.role === 'admin' && (
                                    <div className="bg-white bg-opacity-20 rounded-lg p-3">
                                        <span className="text-xs font-medium opacity-90">Users Affected</span>
                                        <p className="text-2xl font-bold mt-1">
                                            {latestReminderEvent.data.summary?.totalUsers || new Set(latestReminderEvent.data.tasks.map((t: TaskReminder) => t.userEmail)).size}
                                        </p>
                                    </div>
                                )}
                                <div className="bg-white bg-opacity-20 rounded-lg p-3">
                                    <span className="text-xs font-medium opacity-90">Threshold</span>
                                    <p className="text-2xl font-bold mt-1">{latestReminderEvent.data.thresholdHours || latestReminderEvent.data.summary?.thresholdHours || 24}h</p>
                                </div>
                                <div className="bg-white bg-opacity-20 rounded-lg p-3">
                                    <span className="text-xs font-medium opacity-90">Oldest Task</span>
                                    <p className="text-2xl font-bold mt-1">
                                        {Math.max(...userTasks.map((t: TaskReminder) => t.daysOld || 0))}d
                                    </p>
                                </div>
                            </div>
                            {user?.role !== 'admin' && (
                                <div className="flex items-center gap-2 mt-3 bg-white bg-opacity-20 rounded-lg px-3 py-2">
                                    <MdPerson className="w-4 h-4" />
                                    <span className="text-sm font-medium">Your Email: {user?.email}</span>
                                </div>
                            )}
                        </div>

                        {/* Tasks Display */}
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                            {user?.role === 'admin' ? (
                                // Admin view: Grouped by user
                                Object.entries(groupTasksByUser(userTasks)).map(([email, tasks]) => (
                                    <div key={email} className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200">
                                        <div className="flex items-center justify-between mb-3 pb-3 border-b-2 border-gray-300">
                                            <div className="flex items-center gap-2">
                                                <MdPerson className="w-5 h-5 text-purple-600" />
                                                <h4 className="font-bold text-gray-800">{email}</h4>
                                            </div>
                                            <span className="bg-purple-100 text-purple-700 px-3 py-1.5 rounded-full text-xs font-bold">
                                                {tasks.length} task(s)
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            {tasks.map((task: TaskReminder) => {
                                                const priority = getPriorityLabel(task.daysOld || 0);
                                                return (
                                                    <div key={task.taskId} className={`border-l-4 rounded-lg p-3 ${getPriorityColor(task.daysOld || 0)}`}>
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="flex items-start gap-2 flex-1">
                                                                <span className="text-lg">{priority.icon}</span>
                                                                <div className="flex-1">
                                                                    <h5 className="font-bold text-gray-800 text-sm mb-1">{task.title}</h5>
                                                                    <p className="text-xs text-gray-600 mb-2">{task.description}</p>
                                                                    <p className="text-xs text-gray-500">Created: {new Date(task.createdAt).toLocaleString()}</p>
                                                                </div>
                                                            </div>
                                                            <span className={`${priority.color} px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap`}>
                                                                {priority.text}
                                                            </span>
                                                        </div>
                                                        <div className="mt-2 bg-white bg-opacity-60 rounded p-2 text-xs flex justify-between">
                                                            <span>Age: <strong>{task.age}</strong></span>
                                                            <span>Days: <strong>{task.daysOld || 0}</strong></span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                // User view: Just their tasks
                                userTasks.map((task: TaskReminder, index: number) => {
                                    const priority = getPriorityLabel(task.daysOld || 0);
                                    return (
                                        <div key={task.taskId} className={`border-l-4 rounded-xl p-4 ${getPriorityColor(task.daysOld || 0)}`}>
                                            <div className="flex items-start justify-between gap-3 mb-3">
                                                <div className="flex items-start gap-3 flex-1">
                                                    <span className="text-2xl mt-1">{priority.icon}</span>
                                                    <div className="flex-1">
                                                        <h4 className="font-bold text-gray-800 text-base mb-1">
                                                            {index + 1}. {task.title}
                                                        </h4>
                                                        <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                                                        <p className="text-xs text-gray-500">
                                                            Created: {new Date(task.createdAt).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className={`${priority.color} px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap`}>
                                                    {priority.text}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between bg-white bg-opacity-60 rounded-lg p-2">
                                                <span className="text-xs font-semibold text-gray-600">Age: <strong className="text-gray-800">{task.age}</strong></span>
                                                <span className="text-xs font-semibold text-gray-600">Days: <strong className="text-gray-800">{task.daysOld || 0}</strong></span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Footer for Users */}
                        {user?.role !== 'admin' && (
                            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <MdCheckCircle className="w-5 h-5 text-blue-600" />
                                    <h4 className="font-bold text-blue-900">What should you do?</h4>
                                </div>
                                <ul className="text-sm text-blue-800 space-y-1 ml-7 list-disc">
                                    <li>Review each pending task and update its status</li>
                                    <li>Complete tasks that are ready to be finished</li>
                                    <li>Update task descriptions if requirements have changed</li>
                                    <li>Reach out for help if you're blocked on any task</li>
                                </ul>
                            </div>
                        )}

                        {/* Timestamp */}
                        <p className="text-xs text-gray-500 text-center">
                            Reminder sent at: {new Date(latestReminderEvent.data.timestamp).toLocaleString()}
                        </p>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <MdCheckCircle className="w-16 h-16 mx-auto text-green-500 mb-3" />
                        <p className="text-gray-600 text-lg font-medium">No pending task reminders</p>
                        <p className="text-gray-500 text-sm mt-2">
                            {user?.role === 'admin' ? 'All users are up to date with their tasks!' : "You're all caught up!"}
                        </p>
                    </div>
                )}
            </Modal>
        </>
    );
}
