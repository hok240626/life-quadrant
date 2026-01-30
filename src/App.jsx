import React, { useState, useEffect, useCallback } from 'react';
import {
    Plus,
    Calendar,
    LayoutDashboard,
    Grid2X2,
    Moon,
    Sun,
    Trophy,
    Timer,
    Search,
    AlertCircle,
    Sparkles,
    X,
    Brain,
    FileText
} from 'lucide-react';

// Hooks
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTasks } from './hooks/useTasks';
import { usePlayerStats } from './hooks/usePlayerStats';
import { usePomodoro } from './hooks/usePomodoro';
import { useSmartReview } from './hooks/useSmartReview';
import { useResumeExport } from './hooks/useResumeExport';

// Constants
import { TAGS } from './constants';

// Components
import { TaskModal } from './components/tasks/TaskModal';
import { MatrixView } from './components/views/MatrixView';
import { WeeklyView } from './components/views/WeeklyView';
import { DashboardView } from './components/views/DashboardView';
import { AchievementWall } from './components/views/AchievementWall';
import { PomodoroView } from './components/views/PomodoroView';
import { SmartReviewView } from './components/views/SmartReviewView';
import { ResumeExportView } from './components/views/ResumeExportView';

// --- Navigation Item ---
function NavItem({ icon: Icon, label, active, onClick, badge }) {
    return (
        <button
            onClick={onClick}
            className={`
        w-full flex items-center p-3 rounded-xl transition-all duration-200 group relative
        ${active
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 font-bold shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }
      `}
        >
            <Icon className={`w-5 h-5 ${active ? 'stroke-2' : 'stroke-1.5'}`} />
            <span className="hidden lg:block ml-3">{label}</span>
            {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 lg:block hidden" />}
            {badge > 0 && (
                <span className="absolute -top-1 -right-1 lg:static lg:ml-auto min-w-[1.25rem] h-5 flex items-center justify-center text-[10px] font-bold bg-red-500 text-white rounded-full px-1">
                    {badge}
                </span>
            )}
        </button>
    );
}

// --- Filter Button ---
function FilterButton({ active, onClick, label }) {
    return (
        <button
            onClick={onClick}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${active
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
        >
            {label}
        </button>
    );
}

// --- Confetti Effect ---
function Confetti({ particles }) {
    return (
        <>
            {particles.map(p => (
                <div
                    key={p.id}
                    className="fixed w-2 h-2 rounded-full pointer-events-none z-[100]"
                    style={{
                        left: p.x,
                        top: p.y,
                        backgroundColor: p.color,
                        animation: 'confetti 0.8s ease-out forwards',
                        '--tx': `${(Math.random() - 0.5) * 100}px`,
                        '--ty': `${Math.random() * -100 - 50}px`,
                        '--rot': `${Math.random() * 720}deg`
                    }}
                />
            ))}
        </>
    );
}

// --- Level Up Modal ---
function LevelUpModal({ level, title, onClose }) {
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 rounded-3xl text-center text-white shadow-2xl animate-bounce-in max-w-sm mx-4">
                <div className="text-6xl mb-4 animate-float">🎉</div>
                <h2 className="text-3xl font-bold mb-2">升級!</h2>
                <p className="text-6xl font-black mb-4">Lv.{level}</p>
                <p className="text-xl opacity-90 mb-6">{title}</p>
                <button
                    onClick={onClose}
                    className="px-6 py-3 bg-white text-indigo-600 rounded-xl font-bold hover:bg-gray-100 transition-colors"
                >
                    太棒了！
                </button>
            </div>
        </div>
    );
}

// --- Main App ---
export default function App() {
    // State
    const [darkMode, setDarkMode] = useLocalStorage('life-quadrant-dark-mode', false);
    const [view, setView] = useState('matrix');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [notification, setNotification] = useState(null);
    const [confetti, setConfetti] = useState([]);
    const [draggedTaskId, setDraggedTaskId] = useState(null);
    const [showLevelUp, setShowLevelUp] = useState(null);
    const [showSearch, setShowSearch] = useState(false);

    // Hooks
    const taskManager = useTasks();
    const playerStats = usePlayerStats();
    const pomodoro = usePomodoro();
    const smartReview = useSmartReview(taskManager.tasks, playerStats);
    const resumeExport = useResumeExport(taskManager.tasks);

    // Q2 -> Q1 自動升級
    useEffect(() => {
        const upgradedCount = taskManager.checkAndUpgradeTasks();
        if (upgradedCount > 0) {
            showNotification(`⚡ 已自動將 ${upgradedCount} 個即將到期的任務升級為緊急！`);
        }
    }, []);

    // 紙花特效
    useEffect(() => {
        if (confetti.length > 0) {
            const timer = setTimeout(() => {
                setConfetti([]);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [confetti]);

    const triggerConfetti = useCallback((x, y) => {
        const colors = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];
        const newConfetti = Array.from({ length: 25 }).map((_, i) => ({
            id: Date.now() + i,
            x,
            y,
            color: colors[Math.floor(Math.random() * colors.length)],
        }));
        setConfetti(newConfetti);
    }, []);

    const showNotification = useCallback((msg) => {
        setNotification(msg);
        setTimeout(() => setNotification(null), 4000);
    }, []);

    // Handlers
    const handleDragStart = useCallback((e, taskId) => {
        setDraggedTaskId(taskId);
        e.dataTransfer.effectAllowed = 'move';
        e.target.style.opacity = '0.5';
    }, []);

    const handleDragEnd = useCallback((e) => {
        e.target.style.opacity = '1';
        setDraggedTaskId(null);
    }, []);

    const handleDrop = useCallback((e, targetQuadrantId) => {
        e.preventDefault();
        if (draggedTaskId) {
            taskManager.updateQuadrant(draggedTaskId, targetQuadrantId);
        }
    }, [draggedTaskId, taskManager]);

    const handleToggleComplete = useCallback((taskId, e) => {
        const task = taskManager.tasks.find(t => t.id === taskId);
        if (!task) return;

        if (!task.completed && e) {
            triggerConfetti(e.clientX, e.clientY);

            // 獎勵經驗值
            const reward = playerStats.rewardXP(task);
            showNotification(`✨ 獲得 ${reward.xp} XP！`);

            // 檢查升級
            const oldLevel = playerStats.level;
            setTimeout(() => {
                if (playerStats.level > oldLevel) {
                    setShowLevelUp({ level: playerStats.level, title: playerStats.levelTitle });
                }

                // 檢查成就
                const newAchievements = playerStats.checkAchievements();
                if (newAchievements.length > 0) {
                    setTimeout(() => {
                        showNotification(`🏆 解鎖成就: ${newAchievements.map(a => a.name).join(', ')}`);
                    }, 500);
                }
            }, 100);
        }

        taskManager.toggleComplete(taskId);
    }, [taskManager, playerStats, triggerConfetti, showNotification]);

    const handleSaveTask = useCallback((taskData) => {
        if (editingTask) {
            taskManager.updateTask(editingTask.id, taskData);
            showNotification('✅ 任務已更新');
        } else {
            taskManager.addTask(taskData);
            showNotification('✅ 任務已建立');
        }
        setIsModalOpen(false);
        setEditingTask(null);
    }, [editingTask, taskManager, showNotification]);

    const openEditModal = useCallback((task) => {
        setEditingTask(task);
        setIsModalOpen(true);
    }, []);

    const openAddModal = useCallback(() => {
        setEditingTask(null);
        setIsModalOpen(true);
    }, []);

    // Q1 緊急任務數量
    const urgentCount = taskManager.tasksByQuadrant.q1.filter(t => !t.completed).length;

    return (
        <div className={`${darkMode ? 'dark' : ''} h-screen w-full overflow-hidden transition-colors duration-300 select-none`}>
            <div className="flex h-full bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans relative">

                {/* Confetti */}
                <Confetti particles={confetti} />

                {/* Level Up Modal */}
                {showLevelUp && (
                    <LevelUpModal
                        level={showLevelUp.level}
                        title={showLevelUp.title}
                        onClose={() => setShowLevelUp(null)}
                    />
                )}

                {/* Sidebar */}
                <nav className="w-16 lg:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col justify-between p-3 lg:p-4 shadow-sm z-10">
                    <div>
                        {/* Logo */}
                        <div className="flex items-center gap-3 mb-8 px-2 justify-center lg:justify-start">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shrink-0 shadow-lg shadow-indigo-500/30">
                                Q
                            </div>
                            <div className="hidden lg:block">
                                <span className="text-xl font-bold tracking-tight">LifeQuadrant</span>
                                <p className="text-[10px] text-gray-400">人生四象限</p>
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="space-y-2">
                            <NavItem
                                active={view === 'dashboard'}
                                icon={LayoutDashboard}
                                label="儀表板"
                                onClick={() => setView('dashboard')}
                            />
                            <NavItem
                                active={view === 'matrix'}
                                icon={Grid2X2}
                                label="四象限"
                                onClick={() => setView('matrix')}
                                badge={urgentCount}
                            />
                            <NavItem
                                active={view === 'week'}
                                icon={Calendar}
                                label="週時間塊"
                                onClick={() => setView('week')}
                            />
                            <NavItem
                                active={view === 'achievements'}
                                icon={Trophy}
                                label="成就牆"
                                onClick={() => setView('achievements')}
                            />
                            <NavItem
                                active={view === 'pomodoro'}
                                icon={Timer}
                                label="番茄鐘"
                                onClick={() => setView('pomodoro')}
                            />
                            <NavItem
                                active={view === 'review'}
                                icon={Brain}
                                label="智慧回顧"
                                onClick={() => setView('review')}
                            />
                            <NavItem
                                active={view === 'resume'}
                                icon={FileText}
                                label="履歷匯出"
                                onClick={() => setView('resume')}
                            />
                        </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="space-y-3">
                        {/* Player Level Badge */}
                        <div className="hidden lg:flex items-center gap-3 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
                                {playerStats.level}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-500 dark:text-gray-400">等級</p>
                                <p className="text-sm font-bold text-gray-800 dark:text-white truncate">
                                    {playerStats.levelTitle}
                                </p>
                            </div>
                        </div>

                        {/* Add Task Button */}
                        <button
                            onClick={openAddModal}
                            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white p-3 rounded-xl shadow-lg shadow-indigo-500/30 flex items-center justify-center transition-all active:scale-95 group"
                        >
                            <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                            <span className="hidden lg:ml-2 lg:block font-medium">新增任務</span>
                        </button>

                        {/* Theme Toggle */}
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            className="w-full p-2 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400"
                        >
                            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                    </div>
                </nav>

                {/* Main Content */}
                <main className="flex-1 overflow-hidden flex flex-col relative">

                    {/* Header */}
                    <header className="p-4 lg:p-8 pb-0 shrink-0">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
                            <div>
                                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                                    {view === 'matrix' && '優先級矩陣'}
                                    {view === 'week' && '本週概覽'}
                                    {view === 'dashboard' && '生產力儀表板'}
                                    {view === 'achievements' && '成就牆'}
                                    {view === 'pomodoro' && '番茄鐘'}
                                    {view === 'review' && '智慧週回顧'}
                                    {view === 'resume' && '履歷成就匯出'}
                                </h1>
                                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                                    {new Date().toLocaleDateString('zh-TW', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        weekday: 'long'
                                    })}
                                </p>
                            </div>

                            {/* Filter & Search */}
                            {(view === 'matrix' || view === 'week') && (
                                <div className="flex items-center gap-2">
                                    {/* Search */}
                                    <div className="relative">
                                        {showSearch ? (
                                            <div className="flex items-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-scale-in">
                                                <input
                                                    type="text"
                                                    value={taskManager.searchQuery}
                                                    onChange={(e) => taskManager.setSearchQuery(e.target.value)}
                                                    placeholder="搜尋任務..."
                                                    className="px-4 py-2 bg-transparent outline-none text-sm w-48"
                                                    autoFocus
                                                />
                                                <button
                                                    onClick={() => {
                                                        setShowSearch(false);
                                                        taskManager.setSearchQuery('');
                                                    }}
                                                    className="p-2 text-gray-400 hover:text-gray-600"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setShowSearch(true)}
                                                className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-gray-700 transition-colors"
                                            >
                                                <Search className="w-5 h-5" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Filter Pills */}
                                    <div className="flex bg-white dark:bg-gray-800 p-1 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                                        <FilterButton
                                            active={taskManager.activeFilter === 'all'}
                                            onClick={() => taskManager.setActiveFilter('all')}
                                            label="全部"
                                        />
                                        {Object.entries(TAGS).map(([key, tag]) => (
                                            <FilterButton
                                                key={key}
                                                active={taskManager.activeFilter === key}
                                                onClick={() => taskManager.setActiveFilter(key)}
                                                label={tag.label}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Notification */}
                        {notification && (
                            <div className="absolute top-4 right-4 animate-slide-down bg-indigo-600 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-sm z-50">
                                <Sparkles className="w-4 h-4" />
                                {notification}
                            </div>
                        )}
                    </header>

                    {/* View Content */}
                    <div className="flex-1 overflow-hidden p-4 lg:p-8 pt-2">
                        {view === 'matrix' && (
                            <MatrixView
                                tasksByQuadrant={taskManager.tasksByQuadrant}
                                onDragStart={handleDragStart}
                                onDragEnd={handleDragEnd}
                                onDrop={handleDrop}
                                onToggleComplete={handleToggleComplete}
                                onDelete={taskManager.deleteTask}
                                onUpdateQuadrant={taskManager.updateQuadrant}
                                onEdit={openEditModal}
                                onToggleSubtask={taskManager.toggleSubtask}
                                onAddSubtask={taskManager.addSubtask}
                                onDeleteSubtask={taskManager.deleteSubtask}
                            />
                        )}
                        {view === 'week' && (
                            <WeeklyView tasks={taskManager.filteredTasks} />
                        )}
                        {view === 'dashboard' && (
                            <DashboardView
                                tasks={taskManager.tasks}
                                playerStats={playerStats}
                            />
                        )}
                        {view === 'achievements' && (
                            <AchievementWall
                                completedTasks={taskManager.completedTasks}
                                allAchievements={playerStats.allAchievements}
                            />
                        )}
                        {view === 'pomodoro' && (
                            <PomodoroView
                                pomodoro={pomodoro}
                                tasks={taskManager.tasks}
                            />
                        )}
                        {view === 'review' && (
                            <SmartReviewView
                                review={smartReview}
                                playerData={playerStats}
                            />
                        )}
                        {view === 'resume' && (
                            <ResumeExportView
                                resumeExport={resumeExport}
                            />
                        )}
                    </div>
                </main>
            </div>

            {/* Task Modal */}
            <TaskModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingTask(null);
                }}
                onSave={handleSaveTask}
                initialData={editingTask}
            />
        </div>
    );
}
