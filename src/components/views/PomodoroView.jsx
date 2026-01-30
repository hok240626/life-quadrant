import React from 'react';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain, Zap } from 'lucide-react';

export function PomodoroView({ pomodoro, tasks }) {
    const pendingTasks = tasks.filter(t => !t.completed);

    return (
        <div className="h-full overflow-y-auto pb-8 scrollbar-thin">
            <div className="max-w-2xl mx-auto space-y-6">
                {/* Timer Card */}
                <div className={`
          relative overflow-hidden rounded-3xl p-8 text-center transition-all duration-500
          ${pomodoro.mode === 'work'
                        ? 'bg-gradient-to-br from-red-500 to-orange-500'
                        : 'bg-gradient-to-br from-green-500 to-emerald-500'
                    }
        `}>
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white" />
                        <div className="absolute bottom-10 right-10 w-24 h-24 rounded-full bg-white" />
                    </div>

                    <div className="relative z-10">
                        {/* Mode Label */}
                        <div className="flex items-center justify-center gap-2 mb-4">
                            {pomodoro.mode === 'work' ? (
                                <Brain className="w-6 h-6 text-white/80" />
                            ) : (
                                <Coffee className="w-6 h-6 text-white/80" />
                            )}
                            <span className="text-white/80 text-lg font-medium">
                                {pomodoro.modeLabel}
                            </span>
                        </div>

                        {/* Timer Display */}
                        <div className="mb-6">
                            <span className="text-8xl font-bold text-white tracking-tight font-mono">
                                {pomodoro.timeFormatted}
                            </span>
                        </div>

                        {/* Progress Ring */}
                        <div className="w-full h-2 bg-white/20 rounded-full mb-8 overflow-hidden">
                            <div
                                className="h-full bg-white rounded-full transition-all duration-1000"
                                style={{ width: `${pomodoro.progress}%` }}
                            />
                        </div>

                        {/* Controls */}
                        <div className="flex items-center justify-center gap-4">
                            <button
                                onClick={pomodoro.reset}
                                className="p-3 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
                            >
                                <RotateCcw className="w-6 h-6" />
                            </button>

                            <button
                                onClick={pomodoro.isRunning ? pomodoro.pause : pomodoro.start}
                                className="p-6 rounded-full bg-white text-gray-800 hover:scale-105 transition-transform shadow-lg"
                            >
                                {pomodoro.isRunning ? (
                                    <Pause className="w-8 h-8" />
                                ) : (
                                    <Play className="w-8 h-8 ml-1" />
                                )}
                            </button>

                            <button
                                onClick={pomodoro.skip}
                                className="p-3 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
                            >
                                <SkipForward className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Session Counter */}
                        <div className="mt-6 flex items-center justify-center gap-2">
                            {[1, 2, 3, 4].map(i => (
                                <div
                                    key={i}
                                    className={`w-3 h-3 rounded-full transition-all ${i <= (pomodoro.currentSession % 4 || 4)
                                            ? 'bg-white'
                                            : 'bg-white/30'
                                        }`}
                                />
                            ))}
                        </div>
                        <p className="text-white/60 text-sm mt-2">
                            第 {pomodoro.currentSession} 個番茄
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center shadow-sm border border-gray-100 dark:border-gray-700">
                        <Zap className="w-8 h-8 mx-auto mb-2 text-amber-500" />
                        <p className="text-3xl font-bold text-gray-800 dark:text-white">
                            {pomodoro.todaySessions}
                        </p>
                        <p className="text-sm text-gray-500">今日番茄</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 text-center shadow-sm border border-gray-100 dark:border-gray-700">
                        <Brain className="w-8 h-8 mx-auto mb-2 text-indigo-500" />
                        <p className="text-3xl font-bold text-gray-800 dark:text-white">
                            {pomodoro.totalSessions}
                        </p>
                        <p className="text-sm text-gray-500">累計番茄</p>
                    </div>
                </div>

                {/* Current Task */}
                {pomodoro.activeTask ? (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                            正在專注
                        </h3>
                        <p className="text-lg font-medium text-gray-800 dark:text-white">
                            {pomodoro.activeTask.title}
                        </p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                            選擇任務來專注
                        </h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {pendingTasks.slice(0, 5).map(task => (
                                <button
                                    key={task.id}
                                    onClick={() => pomodoro.setTask(task)}
                                    className="w-full text-left p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all"
                                >
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        {task.title}
                                    </p>
                                </button>
                            ))}
                            {pendingTasks.length === 0 && (
                                <p className="text-center text-gray-400 py-4">
                                    沒有待辦任務
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* Tips */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-indigo-100 dark:border-indigo-800">
                    <h3 className="font-bold text-indigo-700 dark:text-indigo-400 mb-2">
                        🍅 番茄工作法小技巧
                    </h3>
                    <ul className="text-sm text-indigo-600 dark:text-indigo-300 space-y-1.5">
                        <li>• 專注 25 分鐘後，休息 5 分鐘</li>
                        <li>• 每完成 4 個番茄，休息 15-30 分鐘</li>
                        <li>• 專注期間避免任何干擾</li>
                        <li>• 如果被打斷，該番茄作廢重新開始</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default PomodoroView;
