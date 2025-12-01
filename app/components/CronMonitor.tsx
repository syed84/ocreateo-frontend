'use client';

import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAlert } from '../lib/alert-context';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import { 
  MdSchedule, 
  MdPlayArrow, 
  MdCheckCircle, 
  MdError,
  MdRefresh
} from 'react-icons/md';

interface CronJob {
  name: string;
  schedule: string;
  running: boolean;
  lastRun?: string;
  nextRun?: string;
}

export default function CronMonitor() {
  const [cronStatus, setCronStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const { showAlert } = useAlert();

  useEffect(() => {
    loadCronStatus();
    // Refresh every 30 seconds
    const interval = setInterval(loadCronStatus, 30000);
    return () => clearInterval(interval);
  }, []);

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
    } else {
      showAlert('error', result.message || 'Failed to trigger reminders');
    }
    setTriggering(false);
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
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
              <MdSchedule className="w-7 h-7 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Cron Jobs Monitor</h2>
              <p className="text-purple-100 text-sm mt-1">Automated task management</p>
            </div>
          </div>
          <Button
            onClick={loadCronStatus}
            variant="outline"
            size="sm"
            icon={<MdRefresh className="w-4 h-4 text-black"/>}
            className="!bg-white text-black !bg-opacity-20 !border-white hover:bg-black"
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
            icon={<MdSchedule className="w-5 h-5" />}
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
          <h3 className="font-bold text-lg text-gray-800 mb-4">Scheduled Jobs</h3>
          <div className="space-y-3">
            {cronStatus.jobs.map((job: CronJob, index: number) => (
              <div
                key={index}
                className="border-2 border-gray-200 rounded-xl p-4 hover:border-purple-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-bold text-gray-800">{job.name}</h4>
                      {job.running ? (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <MdCheckCircle className="w-3 h-3" />
                          Running
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-bold">
                          Idle
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                      <div>
                        <span className="font-semibold">Schedule:</span>
                        <code className="ml-2 bg-gray-100 px-2 py-0.5 rounded text-xs">
                          {job.schedule}
                        </code>
                      </div>
                      {job.lastRun && (
                        <div>
                          <span className="font-semibold">Last Run:</span>
                          <span className="ml-2">{new Date(job.lastRun).toLocaleString()}</span>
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

      {/* Raw Data */}
      <div className="bg-white p-6 rounded-2xl shadow-lg">
        <h3 className="font-bold text-lg text-gray-800 mb-4">Raw Status Data</h3>
        <div className="bg-gray-50 p-4 rounded-xl overflow-auto">
          <pre className="text-xs text-gray-700 whitespace-pre-wrap">
            {JSON.stringify(cronStatus, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}