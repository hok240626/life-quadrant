import React, { useState } from 'react';
import {
    FileText,
    Download,
    Copy,
    Check,
    Award,
    Star,
    Filter,
    Calendar,
    Briefcase,
    GraduationCap,
    Heart,
    Dumbbell,
    ChevronDown,
    ChevronUp,
    Sparkles,
    FileJson,
    FileCode,
    ClipboardCheck
} from 'lucide-react';

export function ResumeExportView({ resumeExport }) {
    const [expandedIds, setExpandedIds] = useState(new Set());
    const [selectedFormat, setSelectedFormat] = useState('markdown');
    const [copied, setCopied] = useState(false);
    const [selectedTags, setSelectedTags] = useState([]);
    const [dateRange, setDateRange] = useState('all');

    if (!resumeExport) return null;

    const {
        report,
        filteredItems,
        setFilters,
        exportJSON,
        exportMarkdown,
        copyToClipboard
    } = resumeExport;

    const tagIcons = {
        work: Briefcase,
        study: GraduationCap,
        life: Heart,
        health: Dumbbell
    };

    const tagLabels = {
        work: '工作',
        study: '學業',
        life: '生活',
        health: '健康'
    };

    const toggleExpanded = (id) => {
        const newSet = new Set(expandedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setExpandedIds(newSet);
    };

    const handleTagToggle = (tag) => {
        const newTags = selectedTags.includes(tag)
            ? selectedTags.filter(t => t !== tag)
            : [...selectedTags, tag];
        setSelectedTags(newTags);
        setFilters({ tags: newTags.length > 0 ? newTags : null, dateRange });
    };

    const handleDateRangeChange = (range) => {
        setDateRange(range);
        setFilters({ tags: selectedTags.length > 0 ? selectedTags : null, dateRange: range });
    };

    const handleExport = () => {
        if (selectedFormat === 'json') {
            exportJSON();
        } else {
            exportMarkdown();
        }
    };

    const handleCopy = async () => {
        await copyToClipboard();
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="h-full overflow-y-auto pb-8 scrollbar-thin">
            <div className="max-w-5xl mx-auto space-y-6">

                {/* Header */}
                <div className="bg-gradient-to-br from-teal-500 via-emerald-500 to-green-500 rounded-3xl p-8 text-white relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-10 right-10 w-40 h-40 rounded-full bg-white" />
                        <div className="absolute bottom-5 left-10 w-24 h-24 rounded-full bg-white" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <FileText className="w-8 h-8" />
                            <h2 className="text-2xl font-bold">履歷成就匯出</h2>
                        </div>

                        <p className="text-white/90 text-lg mb-6 max-w-2xl">
                            將你的任務成就轉換為專業的履歷格式，AI 將協助優化描述
                        </p>

                        {/* Stats */}
                        <div className="flex flex-wrap gap-4">
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-4">
                                <p className="text-white/70 text-sm mb-1">可匯出成就</p>
                                <p className="text-3xl font-bold">{report?.totalAchievements || 0}</p>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-4">
                                <p className="text-white/70 text-sm mb-1">里程碑任務</p>
                                <p className="text-3xl font-bold">{report?.milestones?.length || 0}</p>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-4">
                                <p className="text-white/70 text-sm mb-1">累計經驗值</p>
                                <p className="text-3xl font-bold">{report?.totalXP || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters & Export Controls */}
                <div className="flex flex-wrap gap-4 items-center justify-between bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    {/* Tag Filters */}
                    <div className="flex flex-wrap gap-2">
                        <span className="text-sm text-gray-500 flex items-center gap-1 mr-2">
                            <Filter className="w-4 h-4" />
                            篩選：
                        </span>
                        {Object.entries(tagLabels).map(([tag, label]) => {
                            const Icon = tagIcons[tag];
                            const isSelected = selectedTags.includes(tag);
                            return (
                                <button
                                    key={tag}
                                    onClick={() => handleTagToggle(tag)}
                                    className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                    ${isSelected
                                            ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300 ring-2 ring-teal-500'
                                            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200'
                                        }
                  `}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    {label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Date Range */}
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <select
                            value={dateRange}
                            onChange={(e) => handleDateRangeChange(e.target.value)}
                            className="bg-gray-100 dark:bg-gray-700 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500"
                        >
                            <option value="all">全部時間</option>
                            <option value="week">本週</option>
                            <option value="month">本月</option>
                            <option value="quarter">本季</option>
                            <option value="year">今年</option>
                        </select>
                    </div>
                </div>

                {/* Export Actions */}
                <div className="flex flex-wrap gap-4 items-center bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    {/* Format Selection */}
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">格式：</span>
                        <button
                            onClick={() => setSelectedFormat('markdown')}
                            className={`
                flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${selectedFormat === 'markdown'
                                    ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300'
                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200'
                                }
              `}
                        >
                            <FileCode className="w-4 h-4" />
                            Markdown
                        </button>
                        <button
                            onClick={() => setSelectedFormat('json')}
                            className={`
                flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${selectedFormat === 'json'
                                    ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300'
                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200'
                                }
              `}
                        >
                            <FileJson className="w-4 h-4" />
                            JSON
                        </button>
                    </div>

                    <div className="flex-grow" />

                    {/* Action Buttons */}
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                    >
                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        {copied ? '已複製' : '複製到剪貼簿'}
                    </button>
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-lg hover:from-teal-600 hover:to-emerald-600 transition-all shadow-md"
                    >
                        <Download className="w-4 h-4" />
                        匯出 {selectedFormat.toUpperCase()}
                    </button>
                </div>

                {/* Achievement Items */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-500" />
                        成就列表
                        <span className="text-sm font-normal text-gray-500 ml-2">
                            (共 {filteredItems?.length || 0} 項)
                        </span>
                    </h3>

                    {filteredItems && filteredItems.length > 0 ? (
                        filteredItems.map((item) => {
                            const isExpanded = expandedIds.has(item.id);
                            const TagIcon = tagIcons[item.tag];

                            return (
                                <div
                                    key={item.id}
                                    className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transition-all hover:shadow-md"
                                >
                                    {/* Header */}
                                    <button
                                        onClick={() => toggleExpanded(item.id)}
                                        className="w-full p-5 flex items-center gap-4 text-left hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                                    >
                                        <div className={`
                      p-3 rounded-xl shrink-0
                      ${item.tag === 'work' ? 'bg-blue-100 dark:bg-blue-900/30' :
                                                item.tag === 'study' ? 'bg-purple-100 dark:bg-purple-900/30' :
                                                    item.tag === 'life' ? 'bg-pink-100 dark:bg-pink-900/30' :
                                                        'bg-green-100 dark:bg-green-900/30'}
                    `}>
                                            {TagIcon && <TagIcon className={`w-5 h-5 ${item.tag === 'work' ? 'text-blue-600' :
                                                    item.tag === 'study' ? 'text-purple-600' :
                                                        item.tag === 'life' ? 'text-pink-600' :
                                                            'text-green-600'
                                                }`} />}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold text-gray-800 dark:text-white truncate">
                                                    {item.title}
                                                </h4>
                                                {item.isMilestone && (
                                                    <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-500 truncate">
                                                {item.originalDescription || '無描述'}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="text-xs text-gray-400">
                                                {item.completedAt ? new Date(item.completedAt).toLocaleDateString('zh-TW') : ''}
                                            </span>
                                            <span className="text-sm font-medium text-teal-600 dark:text-teal-400">
                                                +{item.xpEarned} XP
                                            </span>
                                            {isExpanded ? (
                                                <ChevronUp className="w-5 h-5 text-gray-400" />
                                            ) : (
                                                <ChevronDown className="w-5 h-5 text-gray-400" />
                                            )}
                                        </div>
                                    </button>

                                    {/* Expanded Content */}
                                    {isExpanded && (
                                        <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-700">
                                            <div className="pt-4 space-y-4">
                                                {/* STAR Optimized Description */}
                                                <div className="bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 rounded-xl p-5">
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <Sparkles className="w-4 h-4 text-teal-600" />
                                                        <span className="text-sm font-medium text-teal-700 dark:text-teal-400">
                                                            AI 優化描述 (STAR 格式)
                                                        </span>
                                                    </div>
                                                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                                        {item.starDescription || item.originalDescription || '正在生成...'}
                                                    </p>
                                                </div>

                                                {/* Subtasks if any */}
                                                {item.subtasks && item.subtasks.length > 0 && (
                                                    <div>
                                                        <h5 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-2">
                                                            <ClipboardCheck className="w-4 h-4" />
                                                            完成的子任務
                                                        </h5>
                                                        <ul className="space-y-1.5">
                                                            {item.subtasks.filter(st => st.completed).map((st, idx) => (
                                                                <li
                                                                    key={idx}
                                                                    className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                                                                >
                                                                    <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                                                                    {st.text}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {/* Quadrant Info */}
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <span className={`
                            px-2 py-1 rounded text-xs font-medium
                            ${item.quadrant === 'q1' ? 'bg-red-100 text-red-700' :
                                                            item.quadrant === 'q2' ? 'bg-green-100 text-green-700' :
                                                                item.quadrant === 'q3' ? 'bg-amber-100 text-amber-700' :
                                                                    'bg-gray-100 text-gray-700'}
                          `}>
                                                        {item.quadrant?.toUpperCase()}
                                                    </span>
                                                    <span>{tagLabels[item.tag]}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-700">
                            <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                            <p className="text-gray-500 text-lg mb-2">尚無可匯出的成就</p>
                            <p className="text-gray-400 text-sm">完成更多任務後，它們將顯示在這裡</p>
                        </div>
                    )}
                </div>

                {/* Preview Section */}
                {filteredItems && filteredItems.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-teal-500" />
                            匯出預覽
                        </h3>
                        <pre className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 text-sm text-gray-700 dark:text-gray-300 overflow-x-auto max-h-64 scrollbar-thin">
                            {selectedFormat === 'json'
                                ? JSON.stringify(filteredItems, null, 2)
                                : filteredItems.map(item =>
                                    `## ${item.title}\n${item.starDescription || item.originalDescription || ''}\n- 完成日期: ${item.completedAt ? new Date(item.completedAt).toLocaleDateString('zh-TW') : 'N/A'}\n- 獲得經驗: ${item.xpEarned} XP\n`
                                ).join('\n')
                            }
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ResumeExportView;
