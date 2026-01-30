import React, { useMemo, useState } from 'react';
import { Trophy, Calendar, Star, Filter, Clock } from 'lucide-react';
import { QUADRANTS, TAGS } from '../../constants';

export function AchievementWall({ completedTasks, allAchievements }) {
    const [filter, setFilter] = useState('all'); // all, week, month
    const [viewMode, setViewMode] = useState('polaroid'); // polaroid, timeline

    // 過濾任務
    const filteredTasks = useMemo(() => {
        const now = new Date();
        return completedTasks.filter(task => {
            if (!task.completedAt) return false;
            const completed = new Date(task.completedAt);

            if (filter === 'week') {
                const weekAgo = new Date(now);
                weekAgo.setDate(weekAgo.getDate() - 7);
                return completed >= weekAgo;
            }
            if (filter === 'month') {
                const monthAgo = new Date(now);
                monthAgo.setMonth(monthAgo.getMonth() - 1);
                return completed >= monthAgo;
            }
            return true;
        });
    }, [completedTasks, filter]);

    // 按日期分組
    const tasksByDate = useMemo(() => {
        const groups = {};
        filteredTasks.forEach(task => {
            const date = new Date(task.completedAt).toLocaleDateString('zh-TW');
            if (!groups[date]) groups[date] = [];
            groups[date].push(task);
        });
        return Object.entries(groups).sort((a, b) => new Date(b[0]) - new Date(a[0]));
    }, [filteredTasks]);

    // 隨機旋轉角度
    const getRotation = (index) => {
        const angles = [-3, 2, -2, 3, -1, 1];
        return angles[index % angles.length];
    };

    return (
        <div className="h-full overflow-y-auto pb-8 scrollbar-thin">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <Trophy className="w-6 h-6 text-amber-500" />
                            成就牆
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            共完成 {completedTasks.length} 個任務
                        </p>
                    </div>

                    <div className="flex gap-2">
                        {/* Filter */}
                        <div className="flex bg-white dark:bg-gray-800 p-1 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                            <button
                                onClick={() => setFilter('all')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === 'all'
                                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                                        : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                            >
                                全部
                            </button>
                            <button
                                onClick={() => setFilter('week')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === 'week'
                                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                                        : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                            >
                                本週
                            </button>
                            <button
                                onClick={() => setFilter('month')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === 'month'
                                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                                        : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                            >
                                本月
                            </button>
                        </div>
                    </div>
                </div>

                {/* Achievements Badges */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                        <Star className="w-5 h-5 text-amber-500" />
                        成就徽章
                    </h3>
                    <div className="flex flex-wrap gap-3">
                        {allAchievements.map(achievement => (
                            <div
                                key={achievement.id}
                                className={`
                  group relative flex items-center gap-2 px-4 py-2 rounded-xl border transition-all cursor-default
                  ${achievement.unlocked
                                        ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200 dark:from-amber-900/20 dark:to-yellow-900/20 dark:border-amber-800'
                                        : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-50 grayscale'
                                    }
                `}
                            >
                                <span className="text-2xl">{achievement.icon}</span>
                                <div>
                                    <p className={`text-sm font-bold ${achievement.unlocked ? 'text-amber-700 dark:text-amber-400' : 'text-gray-500'
                                        }`}>
                                        {achievement.name}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {achievement.description}
                                    </p>
                                </div>
                                {achievement.unlocked && (
                                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-sm">
                                        <span className="text-white text-xs">✓</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Polaroid Wall */}
                {filteredTasks.length > 0 ? (
                    <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 min-h-[400px]">
                        <div className="flex flex-wrap gap-6 justify-center">
                            {filteredTasks.slice(0, 20).map((task, index) => (
                                <div
                                    key={task.id}
                                    className="polaroid w-40 bg-white dark:bg-gray-800 rounded-sm shadow-lg hover:shadow-xl transition-all cursor-pointer"
                                    style={{ '--rotation': `${getRotation(index)}deg` }}
                                >
                                    {/* Image Area */}
                                    <div className={`
                    h-28 rounded-sm flex items-center justify-center text-4xl
                    ${task.quadrant === 'q1' ? 'bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/30 dark:to-red-800/30' :
                                            task.quadrant === 'q2' ? 'bg-gradient-to-br from-green-100 to-emerald-200 dark:from-green-900/30 dark:to-emerald-800/30' :
                                                task.quadrant === 'q3' ? 'bg-gradient-to-br from-yellow-100 to-amber-200 dark:from-yellow-900/30 dark:to-amber-800/30' :
                                                    'bg-gradient-to-br from-gray-100 to-slate-200 dark:from-gray-700 dark:to-slate-700'}
                  `}>
                                        {task.quadrant === 'q1' && '🔥'}
                                        {task.quadrant === 'q2' && '🌱'}
                                        {task.quadrant === 'q3' && '⚡'}
                                        {task.quadrant === 'q4' && '✨'}
                                    </div>

                                    {/* Task Title */}
                                    <div className="p-3 text-center">
                                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                                            {task.title}
                                        </p>
                                        <div className="flex items-center justify-center gap-1 mt-2 text-xs text-gray-400">
                                            <Clock className="w-3 h-3" />
                                            {new Date(task.completedAt).toLocaleDateString('zh-TW', {
                                                month: 'numeric',
                                                day: 'numeric'
                                            })}
                                        </div>
                                        <div className={`mt-2 inline-block text-[10px] px-2 py-0.5 rounded ${TAGS[task.tag]?.color || ''}`}>
                                            {TAGS[task.tag]?.label || ''}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {filteredTasks.length > 20 && (
                            <p className="text-center text-gray-500 dark:text-gray-400 mt-6 text-sm">
                                還有 {filteredTasks.length - 20} 個成就...
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                            <Trophy className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-600 dark:text-gray-400 mb-2">
                            尚無完成任務
                        </h3>
                        <p className="text-sm text-gray-500">
                            完成任務後，它們會出現在這裡成為你的成就記錄！
                        </p>
                    </div>
                )}

                {/* Timeline View */}
                {tasksByDate.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-bold mb-6 text-gray-800 dark:text-white flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-indigo-500" />
                            時間軸
                        </h3>

                        <div className="relative">
                            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500" />

                            <div className="space-y-6">
                                {tasksByDate.slice(0, 7).map(([date, dateTasks]) => (
                                    <div key={date} className="relative pl-10">
                                        <div className="absolute left-2 w-5 h-5 rounded-full bg-indigo-500 border-4 border-white dark:border-gray-800 shadow-sm" />

                                        <div>
                                            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                                                {date}
                                            </p>
                                            <div className="space-y-2">
                                                {dateTasks.map(task => (
                                                    <div
                                                        key={task.id}
                                                        className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                                                    >
                                                        <span className={`w-2 h-2 rounded-full ${task.quadrant === 'q1' ? 'bg-red-500' :
                                                                task.quadrant === 'q2' ? 'bg-green-500' :
                                                                    task.quadrant === 'q3' ? 'bg-yellow-500' : 'bg-gray-400'
                                                            }`} />
                                                        <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                                                            {task.title}
                                                        </span>
                                                        <span className="text-xs text-gray-400">
                                                            +{QUADRANTS[task.quadrant].xp} XP
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AchievementWall;
