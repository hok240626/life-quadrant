import React, { useMemo } from 'react';
import { CheckCircle, AlertCircle, TrendingUp, Target, Flame, Award } from 'lucide-react';
import { QUADRANTS, TAGS, SKILLS } from '../../constants';

function StatCard({ title, value, subtitle, color, progress, icon: Icon }) {
    const colors = {
        indigo: 'text-indigo-600 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100 dark:from-indigo-900/20 dark:to-purple-900/20 dark:border-indigo-900/30 dark:text-indigo-400',
        red: 'text-red-600 bg-gradient-to-br from-red-50 to-orange-50 border-red-100 dark:from-red-900/20 dark:to-orange-900/20 dark:border-red-900/30 dark:text-red-400',
        green: 'text-green-600 bg-gradient-to-br from-green-50 to-emerald-50 border-green-100 dark:from-green-900/20 dark:to-emerald-900/20 dark:border-green-900/30 dark:text-green-400',
        amber: 'text-amber-600 bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-100 dark:from-amber-900/20 dark:to-yellow-900/20 dark:border-amber-900/30 dark:text-amber-400',
    };
    const theme = colors[color] || colors.indigo;

    return (
        <div className={`p-6 rounded-2xl shadow-sm border ${theme} relative overflow-hidden group hover:shadow-md transition-all`}>
            {Icon && (
                <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Icon className="w-16 h-16" />
                </div>
            )}
            <p className="text-sm opacity-80 mb-1 font-medium">{title}</p>
            <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{value}</span>
                {subtitle && <span className="text-sm opacity-70">{subtitle}</span>}
            </div>
            {progress !== undefined && (
                <div className="w-full bg-white/50 dark:bg-black/20 h-2.5 rounded-full mt-3 overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-1000 bg-current"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}
        </div>
    );
}

export function DashboardView({ tasks, playerStats }) {
    const stats = useMemo(() => {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const q1Count = tasks.filter(t => t.quadrant === 'q1' && !t.completed).length;
        const q2Count = tasks.filter(t => t.quadrant === 'q2' && !t.completed).length;

        // Today's tasks
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayTasks = tasks.filter(t => {
            if (!t.dueDate) return false;
            const due = new Date(t.dueDate);
            due.setHours(0, 0, 0, 0);
            return due.getTime() === today.getTime();
        });

        return {
            total,
            completed,
            q1Count,
            q2Count,
            progress: total === 0 ? 0 : Math.round((completed / total) * 100),
            todayTotal: todayTasks.length,
            todayCompleted: todayTasks.filter(t => t.completed).length
        };
    }, [tasks]);

    return (
        <div className="max-w-6xl mx-auto space-y-6 h-full overflow-y-auto pr-2 pb-20 scrollbar-thin">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="總完成度"
                    value={`${stats.progress}%`}
                    color="indigo"
                    progress={stats.progress}
                    icon={TrendingUp}
                />
                <StatCard
                    title="危機警報 (Q1)"
                    value={stats.q1Count}
                    subtitle="個緊急任務"
                    color="red"
                    icon={AlertCircle}
                />
                <StatCard
                    title="深度工作 (Q2)"
                    value={stats.q2Count}
                    subtitle="個計畫任務"
                    color="green"
                    icon={Target}
                />
                <StatCard
                    title="連續天數"
                    value={playerStats?.streak || 0}
                    subtitle="天"
                    color="amber"
                    icon={Flame}
                />
            </div>

            {/* Player Stats & Skills */}
            {playerStats && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-500" />
                        冒險者資料
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Level Info */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                    {playerStats.level}
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">等級</p>
                                    <p className="text-xl font-bold text-gray-800 dark:text-white">
                                        {playerStats.levelTitle}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        總經驗: {playerStats.totalXP} XP
                                    </p>
                                </div>
                            </div>

                            {/* Level Progress */}
                            <div>
                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                    <span>Lv.{playerStats.level}</span>
                                    <span>{playerStats.levelProgress.current} / {playerStats.levelProgress.needed} XP</span>
                                    <span>Lv.{playerStats.level + 1}</span>
                                </div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                                        style={{ width: `${playerStats.levelProgress.percentage}%` }}
                                    />
                                </div>
                            </div>

                            {/* Streak Bonus */}
                            {playerStats.streak > 0 && (
                                <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                                    <Flame className="w-5 h-5 text-amber-500" />
                                    <div>
                                        <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                                            連續 {playerStats.streak} 天
                                        </p>
                                        <p className="text-xs text-amber-600 dark:text-amber-500">
                                            經驗加成 x{playerStats.streakMultiplier}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Skills */}
                        <div className="space-y-3">
                            {Object.entries(SKILLS).map(([key, skill]) => {
                                const value = playerStats.skills[key] || 0;
                                const percent = Math.min(100, value);
                                const SkillIcon = skill.icon;

                                return (
                                    <div key={key} className="group">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2">
                                                <SkillIcon className={`w-4 h-4 ${skill.color}`} />
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    {skill.name}
                                                </span>
                                            </div>
                                            <span className="text-sm font-bold text-gray-600 dark:text-gray-400">
                                                {value}
                                            </span>
                                        </div>
                                        <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${skill.barClass}`}
                                                style={{ width: `${percent}%` }}
                                            />
                                        </div>
                                        <p className="text-[10px] text-gray-400 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {skill.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Task Lists */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recent Completed */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" /> 近期完成
                    </h3>
                    <div className="space-y-3">
                        {tasks.filter(t => t.completed).slice(0, 5).map(task => (
                            <div
                                key={task.id}
                                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl"
                            >
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                    <span className="text-gray-600 dark:text-gray-400 line-through text-sm">
                                        {task.title}
                                    </span>
                                </div>
                                <span className={`text-xs px-2 py-0.5 rounded ${QUADRANTS[task.quadrant].bg} ${QUADRANTS[task.quadrant].text}`}>
                                    +{QUADRANTS[task.quadrant].xp} XP
                                </span>
                            </div>
                        ))}
                        {tasks.filter(t => t.completed).length === 0 && (
                            <div className="text-center text-gray-400 py-8 text-sm">
                                尚無完成任務，加油！💪
                            </div>
                        )}
                    </div>
                </div>

                {/* Pending Tasks */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-indigo-500" /> 待辦事項
                    </h3>
                    <div className="space-y-3">
                        {tasks.filter(t => !t.completed).slice(0, 5).map(task => (
                            <div
                                key={task.id}
                                className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors group border-l-2 border-transparent hover:border-indigo-500"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-2.5 h-2.5 rounded-full ${task.quadrant === 'q1' ? 'bg-red-500 animate-pulse' :
                                            task.quadrant === 'q2' ? 'bg-green-500' :
                                                task.quadrant === 'q3' ? 'bg-yellow-500' : 'bg-gray-400'
                                        }`} />
                                    <span className="text-gray-700 dark:text-gray-200 text-sm font-medium">
                                        {task.title}
                                    </span>
                                </div>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full ${TAGS[task.tag]?.color || ''}`}>
                                    {TAGS[task.tag]?.label || ''}
                                </span>
                            </div>
                        ))}
                        {tasks.filter(t => !t.completed).length === 0 && (
                            <div className="text-center text-gray-400 py-8 text-sm">
                                太棒了，目前沒有待辦事項！🎉
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DashboardView;
