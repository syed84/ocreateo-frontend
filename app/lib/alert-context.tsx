'use client';

import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import Alert from '../components/Alert';

interface AlertContextType {
  showAlert: (type: 'success' | 'error' | 'info', message: string) => void;
}

const AlertContext = createContext<AlertContextType>({
  showAlert: () => {},
});

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Array<{ id: number; type: 'success' | 'error' | 'info'; message: string }>>([]);

  const showAlert = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now();
    setAlerts((prev) => [...prev, { id, type, message }]);
  }, []);

  const closeAlert = useCallback((id: number) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <div className="fixed top-0 right-0 p-4 space-y-2 z-50">
        {alerts.map((alert) => (
          <Alert
            key={alert.id}
            type={alert.type}
            message={alert.message}
            onClose={() => closeAlert(alert.id)}
          />
        ))}
      </div>
    </AlertContext.Provider>
  );
}

export const useAlert = () => useContext(AlertContext);