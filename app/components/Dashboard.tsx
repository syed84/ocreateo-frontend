'use client';

import { useEffect, useState } from 'react';
import { api, Task } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { useAlert } from '../lib/alert-context';
import { useWebSocket } from '../lib/websocket-context';
import Button from './Button';
import Input from './Input';
import Textarea from './Textarea';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';
import WebSocketMonitor from './WebSocketMonitor';
import {
  MdTask,
  MdAdd,
  MdCheckCircle,
  MdPending,
  MdEdit,
  MdDelete,
  MdLogout,
  MdCheckBox,
  MdCheckBoxOutlineBlank,
  MdMenu,
  MdClose,
  MdPerson,
} from 'react-icons/md';

export default function Dashboard() {
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const { isConnected } = useWebSocket();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [submitting, setSubmitting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    const result = await api.getTasks();
    if (result.success && result.data) {
      setTasks(result.data.tasks);
    } else {
      showAlert('error', result.message || 'Failed to load tasks');
    }
    setLoading(false);
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const result = editingTask
      ? await api.updateTask(editingTask.taskId, { title, description })
      : await api.createTask(title, description);

    if (result.success) {
      showAlert('success', editingTask ? 'Task updated successfully!' : 'Task created successfully!');
      setShowModal(false);
      setEditingTask(null);
      setTitle('');
      setDescription('');
      loadTasks();
    } else {
      showAlert('error', result.message || 'Operation failed');
    }
    setSubmitting(false);
  };

  const handleToggleComplete = async (task: Task) => {
    const result = await api.updateTask(task.taskId, { completed: !task.completed });
    if (result.success) {
      showAlert('success', task.completed ? 'Task marked as pending' : 'Task completed!');
      loadTasks();
    } else {
      showAlert('error', result.message || 'Failed to update task');
    }
  };

  const handleDelete = async (taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      const result = await api.deleteTask(taskId);
      if (result.success) {
        showAlert('success', 'Task deleted successfully');
        loadTasks();
      } else {
        showAlert('error', result.message || 'Failed to delete task');
      }
    }
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setShowModal(true);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <nav className="bg-gradient-to-r from-[#06402B] to-[#08573A] shadow-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex sm:flex-row justify-between items-center gap-4 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-md">
                <MdTask className="w-6 h-6 text-[#06402B]" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">My Tasks</h1>
                {isConnected && (
                  <p className="text-xs text-green-300 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    WebSocket Connected
                  </p>
                )}
              </div>
            </div>
            {/* Hamburger for mobile */}
            <div className=" items-center">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="text-white cursor-pointer focus:outline-none"
                aria-label="Open menu"
              >
                {menuOpen ? <MdClose className="w-7 h-7" /> : <MdMenu className="w-7 h-7" />}
              </button>
            </div>
            {/* Desktop menu */}
            {/* <div className="hidden sm:flex items-center gap-3 sm:gap-4">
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
            </div> */}
            {/* Mobile dropdown menu */}
            {menuOpen && (
              <div className="absolute flex top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-lg z-50 flex flex-col p-4 animate-fade-in">
                <div className="flex items-center gap-2 mb-3">
                  <MdPerson className="w-5 h-5 text-[#06402B]" />
                  <span className="text-gray-800 text-sm font-medium truncate">{user?.email}</span>
                  {/* <span className="bg-yellow-400 text-black px-2 py-1 rounded-lg text-xs font-bold">ADMIN</span> */}
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    api.logout();
                    window.location.reload();
                  }}
                  icon={<MdLogout className="w-4 h-4" />}
                  fullWidth
                >
                  Logout
                </Button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-lg border-l-4 border-[#06402B] hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-xs sm:text-sm font-semibold uppercase tracking-wide">Total Tasks</p>
                <p className="text-3xl sm:text-4xl font-bold text-gray-800 mt-2">{stats.total}</p>
              </div>
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center shadow-md">
                <MdTask className="w-6 h-6 sm:w-7 sm:h-7 text-[#06402B]" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-lg border-l-4 border-green-500 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-xs sm:text-sm font-semibold uppercase tracking-wide">Completed</p>
                <p className="text-3xl sm:text-4xl font-bold text-gray-800 mt-2">{stats.completed}</p>
              </div>
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center shadow-md">
                <MdCheckCircle className="w-6 h-6 sm:w-7 sm:h-7 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-lg border-l-4 border-yellow-500 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-xs sm:text-sm font-semibold uppercase tracking-wide">Pending</p>
                <p className="text-3xl sm:text-4xl font-bold text-gray-800 mt-2">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-2xl flex items-center justify-center shadow-md">
                <MdPending className="w-6 h-6 sm:w-7 sm:h-7 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg mb-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <Button
              onClick={openCreateModal}
              icon={<MdAdd className="w-5 h-5" />}
              size="lg"
              fullWidth
              className="lg:w-auto cursor-pointer"
            >
              Create New Task
            </Button>

            <div className="flex gap-2 w-full lg:w-auto">
              <Button
                onClick={() => setFilter('all')}
                variant={filter === 'all' ? 'primary' : 'outline'}
                size="md"
                fullWidth
              >
                All
              </Button>
              <Button
                onClick={() => setFilter('pending')}
                variant={filter === 'pending' ? 'primary' : 'outline'}
                size="md"
                fullWidth
              >
                Pending
              </Button>
              <Button
                onClick={() => setFilter('completed')}
                variant={filter === 'completed' ? 'primary' : 'outline'}
                size="md"
                fullWidth
              >
                Completed
              </Button>
            </div>
          </div>
        </div>

        {/* Tasks List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="xl" text="Loading tasks..." />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-16 sm:py-20 bg-white rounded-2xl shadow-lg">
            <MdTask className="w-20 h-20 sm:w-24 sm:h-24 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-base sm:text-lg font-medium">
              {filter === 'all' ? 'No tasks yet. Create your first task to get started!' : `No ${filter} tasks`}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-6">
            {filteredTasks.map((task) => (
              <div
                key={task.taskId}
                className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 animate-fade-in"
              >
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className="flex-shrink-0 mt-1 cursor-pointer"
                  >
                    {task.completed ? (
                      <MdCheckBox className="w-6 h-6 text-[#06402B] hover:text-[#075033] transition-colors" />
                    ) : (
                      <MdCheckBoxOutlineBlank className="w-6 h-6 text-gray-400 hover:text-[#06402B] transition-colors" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <h3 className={`text-lg sm:text-xl font-bold break-words mb-2 ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'
                      }`}>
                      {task.title}
                    </h3>
                    <p className={`text-sm sm:text-base break-words mb-3 ${task.completed ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                      {task.description}
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
                      <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full font-medium">
                        📅 {new Date(task.createdAt).toLocaleDateString()}
                      </span>
                      {task.completed && (
                        <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full font-semibold">
                          ✓ Completed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button
                      onClick={() => openEditModal(task)}
                      variant="outline"
                      size="sm"
                      fullWidth
                      icon={<MdEdit className="w-4 h-4" />}
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDelete(task.taskId)}
                      variant="danger"
                      size="sm"
                      fullWidth
                      icon={<MdDelete className="w-4 h-4" />}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingTask(null);
        }}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
      >
        <form onSubmit={handleCreateOrUpdate} className="space-y-5">
          <Input
            label="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            required
          />

          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description"
            rows={5}
            required
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              loading={submitting}
              fullWidth
            >
              {editingTask ? 'Update Task' : 'Create Task'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowModal(false);
                setEditingTask(null);
              }}
              fullWidth
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* WebSocket Monitor - Floating Button */}
      <WebSocketMonitor />

    </div>
  );
}