'use client';

import { useState, useEffect } from 'react';
import { useWebSocket } from '../lib/websocket-context';
import Modal from './Modal';
import Button from './Button';
import { MdNotifications, MdWarning, MdClose, MdTask } from 'react-icons/md';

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

export default function TaskReminderNotification() {
  const [showModal, setShowModal] = useState(false);
  const [reminderData, setReminderData] = useState<any>(null);
  const [showBadge, setShowBadge] = useState(false);
  const { events } = useWebSocket();

  // Listen for task reminder events
  useEffect(() => {
    const reminderEvent = events.find(e => e.type === 'taskReminders');
    if (reminderEvent && reminderEvent.data.tasks && reminderEvent.data.tasks.length > 0) {
      setReminderData(reminderEvent.data);
      setShowBadge(true);
      // Auto-open modal for important reminders
      if (reminderEvent.data.count > 0) {
        setShowModal(true);
      }
    }
  }, [events]);

  const getPriorityColor = (daysOld: number) => {
    if (daysOld >= 5) return 'border-red-500 bg-red-50';
    if (daysOld >= 3) return 'border-orange-500 bg-orange-50';
    if (daysOld >= 1) return 'border-yellow-500 bg-yellow-50';
    return 'border-gray-300 bg-gray-50';
  };

  const getPriorityLabel = (daysOld: number) => {
    if (daysOld >= 5) return { text: 'URGENT', color: 'bg-red-100 text-red-700', icon: '🔴' };
    if (daysOld >= 3) return { text: 'HIGH', color: 'bg-orange-100 text-orange-700', icon: '🟠' };
    if (daysOld >= 1) return { text: 'MEDIUM', color: 'bg-yellow-100 text-yellow-700', icon: '🟡' };
    return { text: 'LOW', color: 'bg-gray-100 text-gray-700', icon: '⚪' };
  };

  const handleDismiss = () => {
    setShowBadge(false);
    setShowModal(false);
  };

  if (!reminderData || !reminderData.tasks || reminderData.tasks.length === 0) {
    return null;
  }

  return (
    <>
      {/* Floating Reminder Badge */}
      {showBadge && (
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-24 right-6 z-40 bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all animate-pulse"
          title="You have pending task reminders"
        >
          <div className="relative">
            <MdNotifications className="w-7 h-7" />
            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white">
              {reminderData.count}
            </span>
          </div>
        </button>
      )}

      {/* Reminder Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="⏰ Task Reminders"
        size="xl"
      >
        <div className="space-y-4">
          {/* Header Alert */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <MdWarning className="w-6 h-6" />
              <h3 className="font-bold text-lg">Attention Required!</h3>
            </div>
            <p className="text-sm text-orange-100">
              You have <strong>{reminderData.count}</strong> incomplete task(s) that need your attention.
              These tasks have been pending for more than {reminderData.thresholdHours} hours.
            </p>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-600 font-semibold">Total Tasks</p>
              <p className="text-2xl font-bold text-red-700">{reminderData.count}</p>
            </div>
            <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-600 font-semibold">Oldest Task</p>
              <p className="text-2xl font-bold text-orange-700">
                {Math.max(...reminderData.tasks.map((t: TaskReminder) => t.daysOld))} days
              </p>
            </div>
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-600 font-semibold">Threshold</p>
              <p className="text-2xl font-bold text-yellow-700">{reminderData.thresholdHours}h</p>
            </div>
          </div>

          {/* Task List */}
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {reminderData.tasks.map((task: TaskReminder, index: number) => {
              const priority = getPriorityLabel(task.daysOld);
              return (
                <div
                  key={task.taskId}
                  className={`border-l-4 rounded-xl p-4 ${getPriorityColor(task.daysOld)} hover:shadow-md transition-shadow`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <span className="text-2xl mt-1">{priority.icon}</span>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800 text-base mb-1">
                          {index + 1}. {task.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <MdTask className="w-4 h-4" />
                          <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`${priority.color} px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap`}>
                      {priority.text}
                    </span>
                  </div>

                  {/* Task Age Highlight */}
                  <div className="flex items-center justify-between bg-white bg-opacity-60 rounded-lg p-2 mt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-600">Age:</span>
                      <span className="text-xs font-bold text-gray-800">{task.age}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-600">Days Old:</span>
                      <span className={`text-xs font-bold ${
                        task.daysOld >= 5 ? 'text-red-600' :
                        task.daysOld >= 3 ? 'text-orange-600' :
                        task.daysOld >= 1 ? 'text-yellow-600' : 'text-gray-600'
                      }`}>
                        {task.daysOld} day(s)
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Info */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <MdTask className="w-5 h-5 text-blue-600" />
              <h4 className="font-bold text-blue-900">What should you do?</h4>
            </div>
            <ul className="text-sm text-blue-800 space-y-1 ml-7 list-disc">
              <li>Review each pending task and update its status</li>
              <li>Complete tasks that are ready to be finished</li>
              <li>Update task descriptions if requirements have changed</li>
              <li>Reach out for help if you're blocked on any task</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleDismiss}
              variant="primary"
              fullWidth
              icon={<MdClose className="w-5 h-5" />}
            >
              Got it, I'll review them
            </Button>
            <Button
              onClick={() => {
                setShowModal(false);
                window.location.reload(); // Refresh to see updated tasks
              }}
              variant="outline"
              fullWidth
            >
              Refresh Tasks
            </Button>
          </div>

          {/* Timestamp */}
          <p className="text-xs text-gray-500 text-center">
            Reminder sent at: {new Date(reminderData.timestamp).toLocaleString()}
          </p>
        </div>
      </Modal>
    </>
  );
}