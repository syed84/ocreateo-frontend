'use client';

import { useEffect, useState } from 'react';
import { api, Task } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { useAlert } from '../lib/alert-context';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import { 
  MdAdminPanelSettings,
  MdTask,
  MdWifi,
  MdSchedule,
  MdCheckCircle,
  MdPending,
  MdNotifications,
  MdLiveTv,
  MdLogout,
  MdPerson,
  MdAnalytics
} from 'react-icons/md';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<any>(null);
  const [cronStatus, setCronStatus] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'tasks' | 'websocket' | 'cron'>('tasks');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    
    if (activeTab === 'tasks') {
      const result = await api.getAllTasks();
      if (result.success && result.data) {
        setTasks(result.data.tasks);
      } else {
        showAlert('error', result.message || 'Failed to load tasks');
      }
    } else if (activeTab === 'websocket') {
      const result = await api.getWebSocketClients();
      if (result.success) {
        setClients(result.data);
      } else {
        showAlert('error', result.message || 'Failed to load WebSocket clients');
      }
    } else if (activeTab === 'cron') {
      const result = await api.getCronStatus();
      if (result.success) {
        setCronStatus(result.data);
      } else {
        showAlert('error', result.message || 'Failed to load cron status');
      }
    }
    
    setLoading(false);
  };

  const handleTestBroadcast = async () => {
    const result = await api.testBroadcast('taskUpdated', {
      message: 'Test broadcast from admin dashboard',
      testData: true,
      timestamp: new Date().toISOString()
    });
    
    if (result.success) {
      showAlert('success', result.message || 'Broadcast sent successfully!');
    } else {
      showAlert('error', result.message || 'Failed to send broadcast');
    }
  };

  const handleTriggerReminders = async () => {
    const result = await api.triggerReminders();
    
    if (result.success) {
      showAlert('success', result.message || 'Reminders triggered successfully!');
    } else {
      showAlert('error', result.message || 'Failed to trigger reminders');
    }
  };

  const tabs = [
    { id: 'tasks', name: 'All Tasks', icon: MdTask },
    { id: 'websocket', name: 'WebSocket', icon: MdWifi },
    { id: 'cron', name: 'Cron Jobs', icon: MdSchedule },
  ];

  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <nav className="bg-gradient-to-r from-[#06402B] to-[#08573A] shadow-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-md">
                <MdAdminPanelSettings className="w-6 h-6 text-[#06402B]" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2">
                <MdPerson className="w-5 h-5 text-white" />
                <span className="text-white text-sm sm:text-base font-medium truncate max-w-[150px] sm:max-w-none">
                  {user?.email}
                </span>
                <span className="bg-yellow-400 text-black px-2 py-1 rounded-lg text-xs font-bold">
                  ADMIN
                </span>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  api.logout();
                  window.location.reload();
                }}
                icon={<MdLogout className="w-4 h-4" />}
              >
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Stats Overview */}
        {activeTab === 'tasks' && !loading && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border-l-4 border-[#06402B]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-semibold uppercase">Total</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">{tasks.length}</p>
                </div>
                <MdTask className="w-8 h-8 text-[#06402B]" />
              </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-semibold uppercase">Done</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">{completedTasks}</p>
                </div>
                <MdCheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-semibold uppercase">Pending</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">{pendingTasks}</p>
                </div>
                <MdPending className="w-8 h-8 text-yellow-600" />
              </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-semibold uppercase">Rate</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">
                    {tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0}%
                  </p>
                </div>
                <div className="text-blue-600 text-2xl font-bold"><MdAnalytics className="w-8 h-8 text-blue-600"/></div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white p-2 rounded-2xl shadow-lg mb-6">
          <div className="grid grid-cols-3 gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-3 sm:px-6 sm:py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-[#06402B] to-[#08573A] text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="hidden sm:inline">{tab.name}</span>
                  <span className="sm:hidden text-xs">{tab.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="xl" text="Loading data..." />
          </div>
        ) : (
          <>
            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
              <div className="animate-fade-in space-y-4">
                {tasks.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
                    <MdTask className="w-24 h-24 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 text-lg font-medium">No tasks found</p>
                  </div>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.taskId}
                      className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border-l-4 border-[#06402B] hover:shadow-xl transition-shadow"
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className={`text-lg sm:text-xl font-bold flex-1 ${
                            task.completed ? 'line-through text-gray-400' : 'text-gray-800'
                          }`}>
                            {task.title}
                          </h3>
                          {task.completed ? (
                            <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1">
                              <MdCheckCircle className="w-4 h-4" />
                              COMPLETED
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1">
                              <MdPending className="w-4 h-4" />
                              PENDING
                            </span>
                          )}
                        </div>
                        <p className="text-sm sm:text-base text-gray-600">{task.description}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm bg-gray-50 p-3 sm:p-4 rounded-xl">
                          <div className="flex items-center gap-2">
                            <MdPerson className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-700">
                              <strong>User ID:</strong> {task.userId.substring(0, 8)}...
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MdTask className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-700">
                              <strong>Task ID:</strong> {task.taskId.substring(0, 8)}...
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-700">
                              <strong>Created:</strong> {new Date(task.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-700">
                              <strong>Updated:</strong> {new Date(task.updatedAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* WebSocket Tab */}
            {activeTab === 'websocket' && clients && (
              <div className="animate-fade-in space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <MdWifi className="w-8 h-8 text-[#06402B]" />
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                          WebSocket Clients
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                          Total Connected: <span className="font-bold text-[#06402B]">{clients.totalClients || 0}</span>
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={handleTestBroadcast}
                      variant="success"
                      icon={<MdLiveTv className="w-5 h-5" />}
                    >
                      Test Broadcast
                    </Button>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-xl overflow-auto">
                    <pre className="text-xs sm:text-sm text-gray-700">
                      {JSON.stringify(clients, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* Cron Tab */}
            {activeTab === 'cron' && cronStatus && (
              <div className="animate-fade-in space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <MdSchedule className="w-8 h-8 text-[#06402B]" />
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                          Cron Jobs Status
                        </h2>
                        <p className="text-sm mt-1">
                          Status: {cronStatus.cronEnabled ? (
                            <span className="text-green-600 font-bold flex items-center gap-1">
                              <MdCheckCircle className="w-4 h-4" />
                              Enabled
                            </span>
                          ) : (
                            <span className="text-red-600 font-bold">✕ Disabled</span>
                          )}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={handleTriggerReminders}
                      variant="success"
                      icon={<MdNotifications className="w-5 h-5" />}
                    >
                      Trigger Reminders
                    </Button>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-xl overflow-auto">
                    <pre className="text-xs sm:text-sm text-gray-700">
                      {JSON.stringify(cronStatus, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}