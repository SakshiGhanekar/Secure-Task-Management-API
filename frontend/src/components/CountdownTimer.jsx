import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import api from '../api/axios';

const CountdownTimer = ({ task, onExpired }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [colorClass, setColorClass] = useState('text-gray-400');
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    // If no estimated time, don't show timer
    if (!task.endTime) {
      setTimeLeft('-');
      return;
    }

    if (task.status === 'Completed') {
      // Show static completed state
      setTimeLeft('Completed');
      setColorClass('text-green-400');
      setIsFlashing(false);
      return;
    }
    
    if (task.isOverdue || task.status === 'Overdue') {
      setTimeLeft('00:00:00');
      setColorClass('text-red-500');
      setIsFlashing(false);
      return;
    }

    const endTime = new Date(task.endTime).getTime();
    const totalSeconds = task.estimatedTime;

    const interval = setInterval(() => {
      const now = Date.now();
      const distance = endTime - now;

      if (distance <= 0) {
        clearInterval(interval);
        setTimeLeft('00:00:00');
        setColorClass('text-red-500');
        setIsFlashing(false);
        // Call parent function to update task status in UI and DB
        if (onExpired) {
          onExpired(task);
        }
      } else {
        const remainingSeconds = Math.floor(distance / 1000);
        
        // Format time left
        const h = Math.floor(remainingSeconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((remainingSeconds % 3600) / 60).toString().padStart(2, '0');
        const s = (remainingSeconds % 60).toString().padStart(2, '0');
        
        setTimeLeft(`${h}:${m}:${s}`);

        // Rules
        // Green: > 50%
        // Yellow: <= 50%
        // Red: < 10 mins (600s)
        // Flashing Red: < 1 min (60s)
        if (remainingSeconds < 60) {
          setColorClass('text-red-500 font-bold');
          setIsFlashing(true);
        } else if (remainingSeconds < 600) {
          setColorClass('text-red-400');
          setIsFlashing(false);
        } else if (remainingSeconds <= (totalSeconds / 2)) {
          setColorClass('text-yellow-400');
          setIsFlashing(false);
        } else {
          setColorClass('text-green-400');
          setIsFlashing(false);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [task, onExpired]);

  if (!task.endTime) return <span className="text-gray-500">-</span>;

  return (
    <div className={`flex items-center gap-2 ${colorClass} ${isFlashing ? 'animate-pulse' : ''}`}>
      <Clock size={16} />
      <span className="font-mono text-sm">{timeLeft}</span>
    </div>
  );
};

export default CountdownTimer;
