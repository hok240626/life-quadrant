import React, { useState } from 'react';
import {
    TrendingUp,
    TrendingDown,
    Brain,
    Lightbulb,
    Award,
    Clock,
    Target,
    Zap,
    ChevronRight,
    Sparkles,
    BarChart3,
    Calendar
} from 'lucide-react';
import { TAGS } from '../../constants';

export function SmartReviewView({ review, playerData }) {
    const [selectedTab, setSelectedTab] = useState('overview');

    if (!review) return null;

    const tagLabels = { work: '工作', study: '學業', life: '生活', health: '健康' };

    return (
        <div className="h-full overflow-y-auto pb-8 scrollbar-thin">
            <div className="max-w-5xl mx-auto space-y-6">

                {/* Header */}
                <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-3xl p-8 text-white relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-10 right-10 w-40 h-40 rounded-full bg-white" />
                        <div className="absolute bottom-5 left-10 w-24 h-24 rounded-full bg-white" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <Brain className="w-8 h-8" />
                            <h2 className="text-2xl font-bold">智慧週回顧</h2>
                        </div>

                        <p className="text-white/90 text-lg mb-6 leading-relaxed max-w-2xl">
                            "{review.aiEncouragement}"
                        </p>

                        {/* Week Comparison */}
                        <div className="flex items-center gap-4">
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-4">
                                <p className="text-white/70 text-sm mb-1">本週完成</p>
                                <p className="text-4xl font-bold">{review.weekComparison.thisWeek}</p>
                            </div>

                            <div className="flex items-center gap-2">
                                {review.weekComparison.improved ? (
                                    <TrendingUp className="w-8 h-8 text-green-300" />
                                ) : (
                                    <TrendingDown className="w-8 h-8 text-red-300" />
                                )}
                                <span className={`text-2xl font-bold ${review.weekComparison.improved ? 'text-green-300' : 'text-red-300'
                                    }`}>
                                    {review.weekComparison.difference > 0 ? '+' : ''}{review.weekComparison.difference}%
                                </span>
                            </div>

                            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-6 py-4">
                                <p className="text-white/70 text-sm mb-1">上週完成</p>
                                <p className="text-4xl font-bold">{review.weekComparison.lastWeek}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 bg-white dark:bg-gray-800 p-1 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <button
                        onClick={() => setSelectedTab('overview')}
                        className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${selectedTab === 'overview'
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                                : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        <BarChart3 className="w-4 h-4" />
                        總覽分析
                    </button>
                    <button
                        onClick={() => setSelectedTab('suggestions')}
                        className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${selectedTab === 'suggestions'
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                                : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        <Lightbulb className="w-4 h-4" />
                        AI 建議
                    </button>
                    <button
                        onClick={() => setSelectedTab('trends')}
                        className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${selectedTab === 'trends'
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                                : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        <TrendingUp className="w-4 h-4" />
                        趨勢分析
                    </button>
                </div>

                {/* Overview Tab */}
                {selectedTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Peak Hours */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                                <Clock className="w-5 h-5 text-amber-500" />
                                產出高峰期
                            </h3>

                            <div className="text-center mb-4">
                                <p className="text-4xl font-bold text-amber-500 mb-1">
                                    {review.peakHours.peakPeriod}
                                </p>
                                <p className="text-sm text-gray-500">
                                    你在這個時段完成最多任務
                                </p>
                            </div>

                            {/* Hour Chart */}
                            <div className="flex items-end gap-0.5 h-20 mt-4">
                                {review.peakHours.hourCounts.slice(6, 24).map((count, idx) => {
                                    const hour = idx + 6;
                                    const height = review.peakHours.maxCount > 0
                                        ? (count / review.peakHours.maxCount) * 100
                                        : 0;
                                    const isPeak = hour === review.peakHours.peakHour;

                                    return (
                                        <div
                                            key={hour}
                                            className="flex-1 group relative"
                                        >
                                            <div
                                                className={`w-full rounded-t transition-all ${isPeak
                                                        ? 'bg-amber-500'
                                                        : 'bg-gray-200 dark:bg-gray-700 group-hover:bg-indigo-300'
                                                    }`}
                                                style={{ height: `${Math.max(4, height)}%` }}
                                            />
                                            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] text-gray-400 opacity-0 group-hover:opacity-100">
                                                {hour}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="flex justify-between mt-6 text-xs text-gray-400">
                                <span>6:00</span>
                                <span>12:00</span>
                                <span>18:00</span>
                                <span>24:00</span>
                            </div>
                        </div>

                        {/* Q2 Ratio */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                                <Target className="w-5 h-5 text-green-500" />
                                深度工作比例
                            </h3>

                            <div className="relative w-40 h-40 mx-auto mb-4">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle
                                        cx="80"
                                        cy="80"
                                        r="70"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="12"
                                        className="text-gray-200 dark:text-gray-700"
                                    />
                                    <circle
                                        cx="80"
                                        cy="80"
                                        r="70"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="12"
                                        strokeLinecap="round"
                                        strokeDasharray={`${review.q2Ratio * 4.4} 440`}
                                        className="text-green-500 transition-all duration-1000"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center flex-col">
                                    <span className="text-4xl font-bold text-gray-800 dark:text-white">
                                        {review.q2Ratio}%
                                    </span>
                                    <span className="text-xs text-gray-500">Q2 任務</span>
                                </div>
                            </div>

                            <p className="text-center text-sm text-gray-500">
                                {review.q2Ratio >= 40
                                    ? '🌟 優秀！你專注於重要但不緊急的任務'
                                    : review.q2Ratio >= 20
                                        ? '💪 不錯！試著增加更多深度工作'
                                        : '💡 建議增加 Q2 任務以獲得長期成長'}
                            </p>
                        </div>

                        {/* Tag Analysis */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 md:col-span-2">
                            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                                <Zap className="w-5 h-5 text-purple-500" />
                                本週分類統計
                            </h3>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {review.tagAnalysis.map(item => {
                                    const TagIcon = TAGS[item.tag]?.icon;
                                    return (
                                        <div
                                            key={item.tag}
                                            className={`p-4 rounded-xl ${TAGS[item.tag]?.color || 'bg-gray-100'}`}
                                        >
                                            <div className="flex items-center gap-2 mb-2">
                                                {TagIcon && <TagIcon className="w-4 h-4" />}
                                                <span className="font-medium">{tagLabels[item.tag] || item.tag}</span>
                                            </div>
                                            <p className="text-2xl font-bold">{item.completed}</p>
                                            <p className="text-xs opacity-70">+{item.xpGained} XP</p>
                                        </div>
                                    );
                                })}
                                {review.tagAnalysis.length === 0 && (
                                    <div className="col-span-4 text-center py-8 text-gray-400">
                                        本週尚無完成任務
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Suggestions Tab */}
                {selectedTab === 'suggestions' && (
                    <div className="space-y-4">
                        {review.aiSuggestions.length > 0 ? (
                            review.aiSuggestions.map((suggestion, idx) => (
                                <div
                                    key={idx}
                                    className={`
                    p-6 rounded-2xl border-2 transition-all hover:shadow-md
                    ${suggestion.type === 'improvement'
                                            ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                                            : suggestion.type === 'strategy'
                                                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                                                : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                                        }
                  `}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={`
                      p-3 rounded-xl shrink-0
                      ${suggestion.type === 'improvement'
                                                ? 'bg-amber-200 dark:bg-amber-800'
                                                : suggestion.type === 'strategy'
                                                    ? 'bg-blue-200 dark:bg-blue-800'
                                                    : 'bg-green-200 dark:bg-green-800'
                                            }
                    `}>
                                            {suggestion.type === 'improvement' && <Lightbulb className="w-6 h-6 text-amber-700 dark:text-amber-300" />}
                                            {suggestion.type === 'strategy' && <Brain className="w-6 h-6 text-blue-700 dark:text-blue-300" />}
                                            {suggestion.type === 'praise' && <Award className="w-6 h-6 text-green-700 dark:text-green-300" />}
                                        </div>

                                        <div className="flex-1">
                                            <h4 className={`
                        font-bold text-lg mb-2
                        ${suggestion.type === 'improvement'
                                                    ? 'text-amber-800 dark:text-amber-300'
                                                    : suggestion.type === 'strategy'
                                                        ? 'text-blue-800 dark:text-blue-300'
                                                        : 'text-green-800 dark:text-green-300'
                                                }
                      `}>
                                                {suggestion.title}
                                            </h4>
                                            <p className={`
                        text-sm leading-relaxed
                        ${suggestion.type === 'improvement'
                                                    ? 'text-amber-700 dark:text-amber-400'
                                                    : suggestion.type === 'strategy'
                                                        ? 'text-blue-700 dark:text-blue-400'
                                                        : 'text-green-700 dark:text-green-400'
                                                }
                      `}>
                                                {suggestion.content}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-700">
                                <Sparkles className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                <p className="text-gray-500">完成更多任務後，AI 將為你提供個人化建議</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Trends Tab */}
                {selectedTab === 'trends' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Slow Progress */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                                <TrendingDown className="w-5 h-5 text-red-500" />
                                需要關注的領域
                            </h3>

                            {review.slowProgressTags.length > 0 ? (
                                <div className="space-y-3">
                                    {review.slowProgressTags.map(item => (
                                        <div key={item.tag} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <span className={`px-2 py-1 rounded text-sm font-medium ${TAGS[item.tag]?.color || ''}`}>
                                                    {tagLabels[item.tag] || item.tag}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-red-500 font-bold">-{item.decline}%</span>
                                                <p className="text-xs text-gray-500">{item.lastWeek} → {item.thisWeek}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <span className="text-4xl mb-2 block">🎉</span>
                                    所有領域都在進步！
                                </div>
                            )}
                        </div>

                        {/* Fast Progress */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-green-500" />
                                進展超前的領域
                            </h3>

                            {review.fastProgressTags.length > 0 ? (
                                <div className="space-y-3">
                                    {review.fastProgressTags.map(item => (
                                        <div key={item.tag} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <span className={`px-2 py-1 rounded text-sm font-medium ${TAGS[item.tag]?.color || ''}`}>
                                                    {tagLabels[item.tag] || item.tag}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-green-500 font-bold">+{item.growth}%</span>
                                                <p className="text-xs text-gray-500">{item.lastWeek} → {item.thisWeek}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    繼續累積數據...
                                </div>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default SmartReviewView;
