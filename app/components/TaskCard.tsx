'use client';

import { MdEdit, MdDelete, MdCheckCircle, MdRadioButtonUnchecked, MdAccessTime } from 'react-icons/md';
import Button from './Button';

interface Task {
    _id: string;
    title: string;
    description: string;
    completed: boolean;
    userId: string;
    userEmail?: string;
    createdAt: string;
    updatedAt: string;
}

interface TaskCardProps {
    task: Task;
    onEdit: (task: Task) => void;
    onDelete: (taskId: string) => void;
    onToggleComplete: (task: Task) => void;
}

export default function TaskCard({ task, onEdit, onDelete, onToggleComplete }: TaskCardProps) {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTaskAge = () => {
        const created = new Date(task.createdAt);
        const now = new Date();
        const diffMs = now.getTime() - created.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffDays > 0) {
            return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        } else if (diffHours > 0) {
            return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        } else {
            return 'Just now';
        }
    };

    return (
        <div className={`bg-white rounded-2xl shadow-lg border-2 transition-all hover:shadow-xl ${task.completed
                ? 'border-green-200 bg-gradient-to-br from-green-50 to-white'
                : 'border-blue-200 hover:border-blue-300'
            }`}>
            {/* Header */}
            <div className="p-6 border-b-2 border-gray-100">
                <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className={`font-bold text-lg flex-1 ${task.completed ? 'text-gray-500 line-through' : 'text-gray-800'
                        }`}>
                        {task.title}
                    </h3>
                    <button
                        onClick={() => onToggleComplete(task)}
                        className={`flex-shrink-0  cursor-pointer p-2 rounded-full transition-all hover:scale-110 ${task.completed
                                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                                : 'bg-gray-100 text-gray-400 hover:bg-blue-100 hover:text-blue-600'
                            }`}
                        title={task.completed ? 'Mark as pending' : 'Mark as completed'}
                    >
                        {task.completed ? (
                            <MdCheckCircle className="w-6 h-6" />
                        ) : (
                            <MdRadioButtonUnchecked className="w-6 h-6" />
                        )}
                    </button>
                </div>

                {task.description && (
                    <p className={`text-sm ${task.completed ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                        {task.description}
                    </p>
                )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <MdAccessTime className="w-4 h-4" />
                        <span className="font-medium">Created {getTaskAge()}</span>
                    </div>
                    {task.completed && (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                            ✓ Completed
                        </span>
                    )}
                </div>

                <div className="flex gap-2">
                    <Button
                        onClick={() => onEdit(task)}
                        variant="outline"
                        size="sm"
                        icon={<MdEdit className="w-4 h-4" />}
                        fullWidth
                    >
                        Edit
                    </Button>
                    <Button
                        onClick={() => onDelete(task._id)}
                        variant="danger"
                        size="sm"
                        icon={<MdDelete className="w-4 h-4" />}
                        fullWidth
                    >
                        Delete
                    </Button>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-400">
                        Last updated: {formatDate(task.updatedAt)}
                    </p>
                </div>
            </div>
        </div>
    );
}