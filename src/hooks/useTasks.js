import { useState, useMemo, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { INITIAL_TASKS, QUADRANTS, TAGS } from '../constants';

/**
 * 任務管理 Hook
 */
export function useTasks() {
    const [tasks, setTasks] = useLocalStorage('life-quadrant-tasks', INITIAL_TASKS);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');

    // 新增任務
    const addTask = useCallback((taskData) => {
        const newTask = {
            ...taskData,
            id: Date.now().toString(),
            completed: false,
            subtasks: taskData.subtasks || [],
            createdAt: new Date().toISOString(),
            completedAt: null
        };
        setTasks(prev => [...prev, newTask]);
        return newTask;
    }, [setTasks]);

    // 更新任務
    const updateTask = useCallback((taskId, updates) => {
        setTasks(prev => prev.map(t =>
            t.id === taskId ? { ...t, ...updates } : t
        ));
    }, [setTasks]);

    // 刪除任務
    const deleteTask = useCallback((taskId) => {
        setTasks(prev => prev.filter(t => t.id !== taskId));
    }, [setTasks]);

    // 切換任務完成狀態
    const toggleComplete = useCallback((taskId) => {
        setTasks(prev => prev.map(t => {
            if (t.id !== taskId) return t;
            const newCompleted = !t.completed;
            return {
                ...t,
                completed: newCompleted,
                completedAt: newCompleted ? new Date().toISOString() : null
            };
        }));
    }, [setTasks]);

    // 更新任務象限
    const updateQuadrant = useCallback((taskId, newQuadrant) => {
        setTasks(prev => prev.map(t =>
            t.id === taskId ? { ...t, quadrant: newQuadrant } : t
        ));
    }, [setTasks]);

    // 切換子任務完成狀態
    const toggleSubtask = useCallback((taskId, subtaskId) => {
        setTasks(prev => prev.map(t => {
            if (t.id !== taskId) return t;
            return {
                ...t,
                subtasks: t.subtasks.map(st =>
                    st.id === subtaskId ? { ...st, completed: !st.completed } : st
                )
            };
        }));
    }, [setTasks]);

    // 新增子任務
    const addSubtask = useCallback((taskId, title) => {
        const newSubtask = {
            id: `st-${Date.now()}`,
            title,
            completed: false
        };
        setTasks(prev => prev.map(t => {
            if (t.id !== taskId) return t;
            return {
                ...t,
                subtasks: [...(t.subtasks || []), newSubtask]
            };
        }));
    }, [setTasks]);

    // 刪除子任務
    const deleteSubtask = useCallback((taskId, subtaskId) => {
        setTasks(prev => prev.map(t => {
            if (t.id !== taskId) return t;
            return {
                ...t,
                subtasks: t.subtasks.filter(st => st.id !== subtaskId)
            };
        }));
    }, [setTasks]);

    // Q2 -> Q1 自動升級
    const checkAndUpgradeTasks = useCallback(() => {
        const now = new Date();
        let upgradedCount = 0;

        setTasks(prev => prev.map(task => {
            if (!task.dueDate || task.completed || task.quadrant !== 'q2') return task;

            const due = new Date(task.dueDate);
            const hoursLeft = (due - now) / (1000 * 60 * 60);

            if (hoursLeft < 24 && hoursLeft > 0) {
                upgradedCount++;
                return { ...task, quadrant: 'q1' };
            }
            return task;
        }));

        return upgradedCount;
    }, [setTasks]);

    // 過濾後的任務
    const filteredTasks = useMemo(() => {
        let result = tasks;

        // 標籤過濾
        if (activeFilter !== 'all') {
            result = result.filter(t => t.tag === activeFilter);
        }

        // 搜尋過濾
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(t =>
                t.title.toLowerCase().includes(query) ||
                (t.description && t.description.toLowerCase().includes(query))
            );
        }

        return result;
    }, [tasks, activeFilter, searchQuery]);

    // 按象限分組的任務
    const tasksByQuadrant = useMemo(() => {
        return {
            q1: filteredTasks.filter(t => t.quadrant === 'q1'),
            q2: filteredTasks.filter(t => t.quadrant === 'q2'),
            q3: filteredTasks.filter(t => t.quadrant === 'q3'),
            q4: filteredTasks.filter(t => t.quadrant === 'q4'),
        };
    }, [filteredTasks]);

    // 已完成的任務（用於成就牆）
    const completedTasks = useMemo(() => {
        return tasks
            .filter(t => t.completed)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    }, [tasks]);

    // 統計數據
    const stats = useMemo(() => {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const q1Count = tasks.filter(t => t.quadrant === 'q1' && !t.completed).length;
        const q2Count = tasks.filter(t => t.quadrant === 'q2' && !t.completed).length;
        const q2Completed = tasks.filter(t => t.quadrant === 'q2' && t.completed).length;

        return {
            total,
            completed,
            pending: total - completed,
            q1Count,
            q2Count,
            q2Completed,
            progress: total === 0 ? 0 : Math.round((completed / total) * 100)
        };
    }, [tasks]);

    return {
        tasks,
        filteredTasks,
        tasksByQuadrant,
        completedTasks,
        stats,
        searchQuery,
        setSearchQuery,
        activeFilter,
        setActiveFilter,
        addTask,
        updateTask,
        deleteTask,
        toggleComplete,
        updateQuadrant,
        toggleSubtask,
        addSubtask,
        deleteSubtask,
        checkAndUpgradeTasks,
    };
}

export default useTasks;
