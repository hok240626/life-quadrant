import React, { useMemo } from 'react';
import { CheckCircle, Calendar } from 'lucide-react';
import { QUADRANTS, TAGS } from '../../constants';

export function WeeklyView({ tasks }) {
    const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        d.setHours(0, 0, 0, 0);
        return d;
    }), []);

    const getTasksForDay = (date) => tasks.filter(t => {
        if (!t.dueDate) return false;
        const d = new Date(t.dueDate);
        return d.getDate() === date.getDate() &&
            d.getMonth() === date.getMonth() &&
            d.getFullYear() === date.getFullYear();
    });

    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

    return (
        <div className="h-full overflow-x-auto pb-4 scrollbar-thin">
            <div className="flex gap-4 min-w-[900px] h-full">
                {days.map((day, idx) => {
                    const dayTasks = getTasksForDay(day);
                    const isToday = idx === 0;
                    const isWeekend = day.getDay() === 0 || day.getDay() === 6;

                    return (
                        <div
                            key={idx}
                            className={`
                flex-1 min-w-[120px] rounded-2xl flex flex-col transition-all
                ${isToday
                                    ? 'bg-gradient-to-b from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border-indigo-200 dark:border-indigo-800 ring-2 ring-indigo-300 dark:ring-indigo-700'
                                    : isWeekend
                                        ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'
                                        : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'
                                } 
                border shadow-sm hover:shadow-md
              `}
                        >
                            {/* Day Header */}
                            <div className={`
                p-4 text-center border-b 
                ${isToday
                                    ? 'border-indigo-200 dark:border-indigo-800 bg-white/50 dark:bg-black/20'
                                    : 'border-gray-100 dark:border-gray-700'
                                }
              `}>
                                <p className={`
                  text-xs font-bold uppercase tracking-wider
                  ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}
                `}>
                                    {isToday && <span className="mr-1">📍</span>}
                                    週{weekdays[day.getDay()]}
                                </p>
                                <p className={`
                  text-2xl font-black mt-1
                  ${isToday
                                        ? 'text-indigo-700 dark:text-indigo-300'
                                        : 'text-gray-700 dark:text-gray-300'
                                    }
                `}>
                                    {day.getDate()}
                                </p>
                                <p className="text-[10px] text-gray-400 mt-0.5">
                                    {day.toLocaleDateString('zh-TW', { month: 'short' })}
                                </p>
                            </div>

                            {/* Tasks */}
                            <div className="p-2 flex-1 overflow-y-auto space-y-2 scrollbar-hide">
                                {dayTasks.length === 0 ? (
                                    <div className="h-full flex items-center justify-center">
                                        <span className="text-xs text-gray-300 dark:text-gray-600 italic">
                                            無任務
                                        </span>
                                    </div>
                                ) : (
                                    dayTasks.map(t => (
                                        <div
                                            key={t.id}
                                            className={`
                        bg-white dark:bg-gray-700 p-3 rounded-xl 
                        border border-gray-100 dark:border-gray-600 
                        text-xs shadow-sm group 
                        hover:border-indigo-300 dark:hover:border-indigo-600
                        hover:shadow-md transition-all cursor-pointer
                        ${t.completed ? 'opacity-60' : ''}
                      `}
                                        >
                                            <div className={`
                        font-medium truncate mb-1.5
                        ${t.completed
                                                    ? 'text-gray-400 line-through'
                                                    : 'text-gray-800 dark:text-gray-200'
                                                }
                      `}>
                                                {t.title}
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <div className={`
                          inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium
                          ${QUADRANTS[t.quadrant].bg} ${QUADRANTS[t.quadrant].text}
                        `}>
                                                    {t.quadrant === 'q1' && '🔥'}
                                                    {t.quadrant === 'q2' && '🌱'}
                                                    {t.quadrant === 'q3' && '⚡'}
                                                    {t.quadrant === 'q4' && '💤'}
                                                    {QUADRANTS[t.quadrant].title.substring(0, 2)}
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    {TAGS[t.tag] && (
                                                        <span className={`w-2 h-2 rounded-full ${t.tag === 'work' ? 'bg-blue-400' :
                                                                t.tag === 'study' ? 'bg-purple-400' :
                                                                    t.tag === 'health' ? 'bg-red-400' : 'bg-emerald-400'
                                                            }`} />
                                                    )}
                                                    {t.completed && (
                                                        <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Day Summary */}
                            {dayTasks.length > 0 && (
                                <div className="p-2 border-t border-gray-100 dark:border-gray-700 text-center">
                                    <span className="text-[10px] text-gray-400">
                                        {dayTasks.filter(t => t.completed).length}/{dayTasks.length} 完成
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default WeeklyView;
