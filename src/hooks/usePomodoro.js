import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalStorage } from './useLocalStorage';

/**
 * 番茄鐘 Hook
 */
export function usePomodoro() {
    const [settings, setSettings] = useLocalStorage('life-quadrant-pomodoro-settings', {
        workDuration: 25, // 分鐘
        shortBreak: 5,
        longBreak: 15,
        sessionsBeforeLongBreak: 4
    });

    const [pomodoroState, setPomodoroState] = useLocalStorage('life-quadrant-pomodoro-state', {
        totalSessions: 0,
        todaySessions: 0,
        lastSessionDate: null
    });

    const [isRunning, setIsRunning] = useState(false);
    const [mode, setMode] = useState('work'); // work, shortBreak, longBreak
    const [timeLeft, setTimeLeft] = useState(settings.workDuration * 60);
    const [currentSession, setCurrentSession] = useState(1);
    const [activeTask, setActiveTask] = useState(null);

    const intervalRef = useRef(null);
    const audioRef = useRef(null);

    // 計算總時間（秒）
    const totalTime = mode === 'work'
        ? settings.workDuration * 60
        : mode === 'shortBreak'
            ? settings.shortBreak * 60
            : settings.longBreak * 60;

    // 進度百分比
    const progress = ((totalTime - timeLeft) / totalTime) * 100;

    // 格式化時間顯示
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // 播放提示音
    const playNotification = useCallback(() => {
        try {
            // 使用 Web Audio API 播放簡單提示音
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            console.log('Audio notification not available');
        }
    }, []);

    // 開始計時
    const start = useCallback(() => {
        setIsRunning(true);
    }, []);

    // 暫停
    const pause = useCallback(() => {
        setIsRunning(false);
    }, []);

    // 重置當前計時
    const reset = useCallback(() => {
        setIsRunning(false);
        setTimeLeft(totalTime);
    }, [totalTime]);

    // 跳過當前階段
    const skip = useCallback(() => {
        setIsRunning(false);

        if (mode === 'work') {
            const newSession = currentSession + 1;

            // 更新統計
            const today = new Date().toDateString();
            setPomodoroState(prev => ({
                ...prev,
                totalSessions: prev.totalSessions + 1,
                todaySessions: prev.lastSessionDate === today ? prev.todaySessions + 1 : 1,
                lastSessionDate: today
            }));

            // 決定下一個模式
            if (currentSession % settings.sessionsBeforeLongBreak === 0) {
                setMode('longBreak');
                setTimeLeft(settings.longBreak * 60);
            } else {
                setMode('shortBreak');
                setTimeLeft(settings.shortBreak * 60);
            }
            setCurrentSession(newSession);
        } else {
            setMode('work');
            setTimeLeft(settings.workDuration * 60);
        }
    }, [mode, currentSession, settings, setPomodoroState]);

    // 設定關聯任務
    const setTask = useCallback((task) => {
        setActiveTask(task);
    }, []);

    // 計時器邏輯
    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        playNotification();
                        skip();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, skip, playNotification]);

    // 更新今日統計
    useEffect(() => {
        const today = new Date().toDateString();
        if (pomodoroState.lastSessionDate !== today) {
            setPomodoroState(prev => ({
                ...prev,
                todaySessions: 0
            }));
        }
    }, []);

    return {
        // 狀態
        isRunning,
        mode,
        timeLeft,
        timeFormatted: formatTime(timeLeft),
        progress,
        currentSession,
        activeTask,

        // 統計
        totalSessions: pomodoroState.totalSessions,
        todaySessions: pomodoroState.todaySessions,

        // 設定
        settings,
        setSettings,

        // 動作
        start,
        pause,
        reset,
        skip,
        setTask,

        // 輔助
        modeLabel: mode === 'work' ? '專注時間' : mode === 'shortBreak' ? '短休息' : '長休息',
        modeColor: mode === 'work' ? 'text-red-500' : 'text-green-500'
    };
}

export default usePomodoro;
