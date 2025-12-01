'use client';

import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAlert } from '../lib/alert-context';
import { useWebSocket } from '../lib/websocket-context';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import Modal from './Modal';
import {
    MdSchedule,
    MdPlayArrow,
    MdCheckCircle,
    MdError,
    MdRefresh,
    MdNotifications,
    MdAccessTime,
    MdWarning,
    MdInfo
} from 'react-icons/md';

interface CronJob {
    name: string;
    schedule: string;
    running: boolean;
    nextExecution?: string;
    lastRun?: string;
}

interface TaskReminder {
    taskId: string;
    userId: string;
    userEmail: string;
    title: string;
    description: string;
    createdAt: string;
    age: string;
    daysOld: number;
}

export default function CronMonitor() {
    const [cronStatus, setCronStatus] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [triggering, setTriggering] = useState(false);
    const [showRemindersModal, setShowRemindersModal] = useState(false);
    const [latestReminders, setLatestReminders] = useState<any>(null);
    const { showAlert } = useAlert();
    const { events } = useWebSocket();

    useEffect(() => {
        loadCronStatus();
        // Refresh every 30 seconds
        const interval = setInterval(loadCronStatus, 30000);
        return () => clearInterval(interval);
    }, []);

    // Listen for WebSocket reminder events
    useEffect(() => {
        const reminderEvent = events.find(e => e.type === 'taskReminders');
        if (reminderEvent) {
            setLatestReminders(reminderEvent.data);
        }
    }, [events]);

    const loadCronStatus = async () => {
        setLoading(true);
        const result = await api.getCronStatus();
        if (result.success) {
            setCronStatus(result.data);
        } else {
            showAlert('error', result.message || 'Failed to load cron status');
        }
        setLoading(false);
    };

    const handleTriggerReminders = async () => {
        setTriggering(true);
        const result = await api.triggerReminders();

        if (result.success) {
            showAlert('success', result.message || 'Reminders triggered successfully!');
            loadCronStatus();

            // Show reminders modal if data is available
            if (result.data) {
                setLatestReminders(result.data);
                setShowRemindersModal(true);
            }
        } else {
            showAlert('error', result.message || 'Failed to trigger reminders');
        }
        setTriggering(false);
    };

    const getPriorityColor = (daysOld: number) => {
        if (daysOld >= 5) return 'border-red-500 bg-red-50';
        if (daysOld >= 3) return 'border-orange-500 bg-orange-50';
        if (daysOld >= 1) return 'border-yellow-500 bg-yellow-50';
        return 'border-gray-300 bg-gray-50';
    };

    const getPriorityLabel = (daysOld: number) => {
        if (daysOld >= 5) return { text: 'URGENT', color: 'bg-red-100 text-red-700' };
        if (daysOld >= 3) return { text: 'HIGH', color: 'bg-orange-100 text-orange-700' };
        if (daysOld >= 1) return { text: 'MEDIUM', color: 'bg-yellow-100 text-yellow-700' };
        return { text: 'LOW', color: 'bg-gray-100 text-gray-700' };
    };

    if (loading) {
        return (
            <div className="bg-white p-8 rounded-2xl shadow-lg">
                <LoadingSpinner size="lg" text="Loading cron status..." />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl shadow-xl p-6 text-white">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                            <MdSchedule className="w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold">Cron Jobs Monitor</h2>
                            <p className="text-purple-100 text-sm mt-1">Automated task management</p>
                        </div>
                    </div>
                    <Button
                        onClick={loadCronStatus}
                        variant="outline"
                        size="sm"
                        icon={<MdRefresh className="w-4 h-4" />}
                        className="!bg-white !bg-opacity-20 !text-white !border-white hover:!bg-opacity-30"
                    >
                        Refresh
                    </Button>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">System Status:</span>
                    {cronStatus?.cronEnabled ? (
                        <span className="flex items-center gap-2 bg-green-500 bg-opacity-30 px-3 py-1.5 rounded-full">
                            <MdCheckCircle className="w-4 h-4" />
                            <span className="text-sm font-semibold">Active</span>
                        </span>
                    ) : (
                        <span className="flex items-center gap-2 bg-red-500 bg-opacity-30 px-3 py-1.5 rounded-full">
                            <MdError className="w-4 h-4" />
                            <span className="text-sm font-semibold">Inactive</span>
                        </span>
                    )}
                </div>
            </div>

            {/* Latest Reminders Summary */}
            {latestReminders && latestReminders.tasks && latestReminders.tasks.length > 0 && (
                <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl shadow-xl p-6 text-white animate-fade-in">
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                                <MdNotifications className="w-7 h-7 animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold">Latest Task Reminders</h3>
                                <p className="text-sm text-orange-100 mt-1">
                                    Last triggered: {new Date(latestReminders.timestamp).toLocaleString()}
                                </p>
                            </div>
                        </div>
                        <Button
                            onClick={() => setShowRemindersModal(true)}
                            variant="outline"
                            size="sm"
                            icon={<MdInfo className="w-4 h-4" />}
                            className="!bg-white !bg-opacity-20 !text-white !border-white hover:!bg-opacity-30"
                        >
                            View Details
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-white bg-opacity-20 rounded-xl p-4">
                            <p className="text-sm font-medium text-orange-100">Tasks Pending</p>
                            <p className="text-3xl font-bold mt-1">{latestReminders.count}</p>
                        </div>
                        <div className="bg-white bg-opacity-20 rounded-xl p-4">
                            <p className="text-sm font-medium text-orange-100">Threshold</p>
                            <p className="text-3xl font-bold mt-1">{latestReminders.thresholdHours}h</p>
                        </div>
                        <div className="bg-white bg-opacity-20 rounded-xl p-4">
                            <p className="text-sm font-medium text-orange-100">Oldest Task</p>
                            <p className="text-3xl font-bold mt-1">
                                {Math.max(...latestReminders.tasks.map((t: TaskReminder) => t.daysOld))}d
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                    <MdPlayArrow className="w-5 h-5 text-purple-600" />
                    Quick Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Button
                        onClick={handleTriggerReminders}
                        loading={triggering}
                        variant="primary"
                        size="lg"
                        icon={<MdNotifications className="w-5 h-5" />}
                        fullWidth
                    >
                        Trigger Task Reminders
                    </Button>
                    <Button
                        onClick={loadCronStatus}
                        variant="outline"
                        size="lg"
                        icon={<MdRefresh className="w-5 h-5" />}
                        fullWidth
                    >
                        Refresh Status
                    </Button>
                </div>
            </div>

            {/* Cron Jobs List */}
            {cronStatus?.jobs && cronStatus.jobs.length > 0 && (
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                    <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                        <MdSchedule className="w-5 h-5 text-purple-600" />
                        Scheduled Jobs
                    </h3>
                    <div className="space-y-3">
                        {cronStatus.jobs.map((job: CronJob, index: number) => (
                            <div
                                key={index}
                                className="border-2 border-gray-200 rounded-xl p-4 hover:border-purple-300 transition-colors"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-3 mb-3">
                                            <h4 className="font-bold text-gray-800 text-lg">{job.name}</h4>
                                            {job.running ? (
                                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                                    <MdCheckCircle className="w-3 h-3" />
                                                    Running
                                                </span>
                                            ) : (
                                                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-bold">
                                                    Idle
                                                </span>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="flex items-center gap-2">
                                                <MdSchedule className="w-4 h-4 text-purple-600" />
                                                <div>
                                                    <span className="text-xs text-gray-500 font-semibold">Schedule:</span>
                                                    <code className="block bg-gray-100 px-2 py-1 rounded text-xs text-gray-800 font-mono mt-1">
                                                        {job.schedule}
                                                    </code>
                                                </div>
                                            </div>

                                            {job.nextExecution && (
                                                <div className="flex items-center gap-2">
                                                    <MdAccessTime className="w-4 h-4 text-blue-600" />
                                                    <div>
                                                        <span className="text-xs text-gray-500 font-semibold">Next Run:</span>
                                                        <p className="text-sm text-gray-800 font-medium mt-1">
                                                            {job.nextExecution}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {job.lastRun && (
                                                <div className="flex items-center gap-2">
                                                    <MdCheckCircle className="w-4 h-4 text-green-600" />
                                                    <div>
                                                        <span className="text-xs text-gray-500 font-semibold">Last Run:</span>
                                                        <p className="text-sm text-gray-800 font-medium mt-1">
                                                            {new Date(job.lastRun).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* System Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cron Info */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                    <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                        <MdInfo className="w-5 h-5 text-blue-600" />
                        Cron Information
                    </h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <span className="text-gray-600 font-medium">Status:</span>
                            <span className={`font-bold ${cronStatus?.cronEnabled ? 'text-green-600' : 'text-red-600'}`}>
                                {cronStatus?.cronEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <span className="text-gray-600 font-medium">Total Jobs:</span>
                            <span className="font-bold text-gray-800">{cronStatus?.jobs?.length || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <span className="text-gray-600 font-medium">Last Check:</span>
                            <span className="font-bold text-gray-800">{new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                </div>

                {/* Reminder Stats */}
                {latestReminders && (
                    <div className="bg-white p-6 rounded-2xl shadow-lg">
                        <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                            <MdWarning className="w-5 h-5 text-orange-600" />
                            Reminder Statistics
                        </h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-600 font-medium">Total Reminders:</span>
                                <span className="font-bold text-gray-800">{latestReminders.count}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-600 font-medium">Threshold:</span>
                                <span className="font-bold text-gray-800">{latestReminders.thresholdHours} hours</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-600 font-medium">Last Triggered:</span>
                                <span className="font-bold text-gray-800">
                                    {new Date(latestReminders.timestamp).toLocaleTimeString()}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Raw Data */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h3 className="font-bold text-lg text-gray-800 mb-4">Raw Status Data</h3>
                <div className="bg-gray-50 p-4 rounded-xl overflow-auto">
                    <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                        {JSON.stringify(cronStatus, null, 2)}
                    </pre>
                </div>
            </div>

            {/* Reminders Detail Modal */}
            {/* <Modal
                isOpen={showRemindersModal}
                onClose={() => setShowRemindersModal(false)}
                title="Task Reminders Details"
                size="xl"
            >
                {latestReminders && latestReminders.tasks && (
                    <div className="space-y-4">
                        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <MdInfo className="w-5 h-5 text-blue-600" />
                                <h3 className="font-bold text-blue-900">Reminder Summary</h3>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                                <div>
                                    <span className="text-gray-600">Total Tasks:</span>
                                    <p className="font-bold text-gray-900">{latestReminders.count}</p>
                                </div>
                                <div>
                                    <span className="text-gray-600">Threshold:</span>
                                    <p className="font-bold text-gray-900">{latestReminders.thresholdHours}h</p>
                                </div>
                                <div>
                                    <span className="text-gray-600">Triggered:</span>
                                    <p className="font-bold text-gray-900">
                                        {new Date(latestReminders.timestamp).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                            {latestReminders.tasks.map((task: TaskReminder, index: number) => {
                                const priority = getPriorityLabel(task.daysOld);
                                return (
                                    <div
                                        key={task.taskId}
                                        className={`border-l-4 rounded-xl p-4 ${getPriorityColor(task.daysOld)}`}
                                    >
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <div className="flex-1">
                                                <h4 className="font-bold text-gray-800 text-lg mb-1">
                                                    {index + 1}. {task.title}
                                                </h4>
                                                <p className="text-sm text-gray-600">{task.description}</p>
                                            </div>
                                            <span className={`${priority.color} px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap`}>
                                                {priority.text}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white bg-opacity-50 p-3 rounded-lg">
                                            <div>
                                                <span className="text-gray-600 font-semibold">User:</span>
                                                <p className="text-gray-800 truncate">{task.userEmail}</p>
                                            </div>
                                            <div>
                                                <span className="text-gray-600 font-semibold">Age:</span>
                                                <p className="text-gray-800 font-bold">{task.age}</p>
                                            </div>
                                            <div>
                                                <span className="text-gray-600 font-semibold">Created:</span>
                                                <p className="text-gray-800">{new Date(task.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <div>
                                                <span className="text-gray-600 font-semibold">Days Old:</span>
                                                <p className="text-gray-800 font-bold">{task.daysOld} day(s)</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </Modal> */}
        </div>
    );
}