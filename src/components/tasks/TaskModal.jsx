import React, { useState, useEffect } from 'react';
import { X, Plus, Edit2, Trash2, Sparkles, Calendar, Tag, Target, FileText } from 'lucide-react';
import { QUADRANTS, TAGS } from '../../constants';
import { useSmartParse } from '../../hooks/useSmartParse';

export function TaskModal({ isOpen, onClose, onSave, initialData }) {
    const { parse } = useSmartParse();

    const [mode, setMode] = useState('smart'); // smart or manual
    const [smartInput, setSmartInput] = useState('');
    const [parsedResult, setParsedResult] = useState(null);
    const [isTyping, setIsTyping] = useState(false);

    // Manual form fields
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [quadrant, setQuadrant] = useState(initialData?.quadrant || 'q2');
    const [tag, setTag] = useState(initialData?.tag || 'work');
    const [date, setDate] = useState(initialData?.dueDate ? initialData.dueDate.split('T')[0] : '');
    const [subtasks, setSubtasks] = useState(initialData?.subtasks || []);
    const [newSubtask, setNewSubtask] = useState('');

    // 重置表單
    useEffect(() => {
        if (initialData) {
            setMode('manual');
            setTitle(initialData.title || '');
            setDescription(initialData.description || '');
            setQuadrant(initialData.quadrant || 'q2');
            setTag(initialData.tag || 'work');
            setDate(initialData.dueDate ? initialData.dueDate.split('T')[0] : '');
            setSubtasks(initialData.subtasks || []);
        } else {
            setMode('smart');
            setSmartInput('');
            setParsedResult(null);
            setTitle('');
            setDescription('');
            setQuadrant('q2');
            setTag('work');
            setDate('');
            setSubtasks([]);
        }
    }, [initialData, isOpen]);

    // AI 解析輸入
    useEffect(() => {
        if (mode === 'smart' && smartInput.trim()) {
            setIsTyping(true);
            const timer = setTimeout(() => {
                const result = parse(smartInput);
                setParsedResult(result);
                setIsTyping(false);
            }, 500);
            return () => clearTimeout(timer);
        } else {
            setParsedResult(null);
        }
    }, [smartInput, mode, parse]);

    // 使用解析結果
    const applyParsedResult = () => {
        if (parsedResult) {
            setTitle(parsedResult.title);
            setQuadrant(parsedResult.quadrant);
            setTag(parsedResult.tag);
            if (parsedResult.dueDate) {
                setDate(parsedResult.dueDate.split('T')[0]);
            }
            setMode('manual');
        }
    };

    // 新增子任務
    const handleAddSubtask = (e) => {
        e.preventDefault();
        if (newSubtask.trim()) {
            setSubtasks([...subtasks, { id: `st-${Date.now()}`, title: newSubtask.trim(), completed: false }]);
            setNewSubtask('');
        }
    };

    // 刪除子任務
    const removeSubtask = (id) => {
        setSubtasks(subtasks.filter(st => st.id !== id));
    };

    // 提交表單
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        onSave({
            title,
            description,
            quadrant,
            tag,
            dueDate: date ? new Date(date).toISOString() : null,
            subtasks
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-100 dark:border-gray-700">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        {initialData ? (
                            <>
                                <Edit2 className="w-5 h-5 text-indigo-500" />
                                編輯任務
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-5 h-5 text-indigo-500" />
                                新增任務
                            </>
                        )}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Mode Toggle (only for new tasks) */}
                {!initialData && (
                    <div className="flex p-2 mx-4 mt-4 bg-gray-100 dark:bg-gray-700 rounded-xl">
                        <button
                            onClick={() => setMode('smart')}
                            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${mode === 'smart'
                                    ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            ✨ AI 智慧輸入
                        </button>
                        <button
                            onClick={() => setMode('manual')}
                            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${mode === 'manual'
                                    ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            📝 手動填寫
                        </button>
                    </div>
                )}

                <div className="p-4 max-h-[70vh] overflow-y-auto">
                    {/* Smart Input Mode */}
                    {mode === 'smart' && !initialData && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    告訴我你想做什麼...
                                </label>
                                <textarea
                                    value={smartInput}
                                    onChange={(e) => setSmartInput(e.target.value)}
                                    placeholder="例如：明天下午要修好那個 bug"
                                    rows={3}
                                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                    autoFocus
                                />
                            </div>

                            {/* Parsed Result */}
                            {isTyping && (
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                    AI 正在解析...
                                </div>
                            )}

                            {parsedResult && !isTyping && (
                                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 space-y-3 border border-indigo-100 dark:border-indigo-800">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">🤖 AI 解析結果</span>
                                    </div>

                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <FileText className="w-4 h-4 text-gray-400" />
                                            <span className="text-gray-600 dark:text-gray-300">標題：</span>
                                            <span className="font-medium text-gray-900 dark:text-white">{parsedResult.title}</span>
                                        </div>

                                        {parsedResult.dueDate && (
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                <span className="text-gray-600 dark:text-gray-300">截止：</span>
                                                <span className="font-medium text-gray-900 dark:text-white">
                                                    {new Date(parsedResult.dueDate).toLocaleString('zh-TW', {
                                                        month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex items-center gap-2">
                                            <Target className="w-4 h-4 text-gray-400" />
                                            <span className="text-gray-600 dark:text-gray-300">優先級：</span>
                                            <span className={`font-medium px-2 py-0.5 rounded ${QUADRANTS[parsedResult.quadrant].bg} ${QUADRANTS[parsedResult.quadrant].text}`}>
                                                {QUADRANTS[parsedResult.quadrant].title}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Tag className="w-4 h-4 text-gray-400" />
                                            <span className="text-gray-600 dark:text-gray-300">標籤：</span>
                                            <span className={`font-medium px-2 py-0.5 rounded ${TAGS[parsedResult.tag].color}`}>
                                                {TAGS[parsedResult.tag].label}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={applyParsedResult}
                                        className="w-full mt-2 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Sparkles className="w-4 h-4" />
                                        使用此結果並編輯
                                    </button>
                                </div>
                            )}

                            {parsedResult && !isTyping && (
                                <button
                                    onClick={() => {
                                        onSave({
                                            title: parsedResult.title,
                                            description: '',
                                            quadrant: parsedResult.quadrant,
                                            tag: parsedResult.tag,
                                            dueDate: parsedResult.dueDate,
                                            subtasks: []
                                        });
                                    }}
                                    className="w-full p-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    直接建立任務
                                </button>
                            )}
                        </div>
                    )}

                    {/* Manual Form Mode */}
                    {(mode === 'manual' || initialData) && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Title */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    任務內容
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="準備做些什麼？"
                                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                    autoFocus={mode === 'manual'}
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    詳細描述 (可選)
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="補充說明..."
                                    rows={2}
                                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                />
                            </div>

                            {/* Quadrant & Tag */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        優先級象限
                                    </label>
                                    <select
                                        value={quadrant}
                                        onChange={e => setQuadrant(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer"
                                    >
                                        {Object.values(QUADRANTS).map(q => (
                                            <option key={q.id} value={q.id}>{q.title} - {q.subtitle}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                        分類標籤
                                    </label>
                                    <select
                                        value={tag}
                                        onChange={e => setTag(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer"
                                    >
                                        {Object.values(TAGS).map(t => (
                                            <option key={t.id} value={t.id}>{t.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Due Date */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    截止日期 (可選)
                                </label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>

                            {/* Subtasks */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    子任務 (可選)
                                </label>
                                <div className="space-y-2">
                                    {subtasks.map(st => (
                                        <div key={st.id} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded-lg">
                                            <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">{st.title}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeSubtask(st.id)}
                                                className="text-gray-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}

                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newSubtask}
                                            onChange={(e) => setNewSubtask(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask(e)}
                                            placeholder="新增子任務..."
                                            className="flex-1 p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddSubtask}
                                            className="px-3 py-2 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 text-gray-600 dark:text-gray-300 rounded-lg transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={!title.trim()}
                                className="w-full p-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition-all flex justify-center items-center gap-2"
                            >
                                {initialData ? <Edit2 className="w-4 h-4" /> : <Plus className="w-5 h-5" />}
                                {initialData ? '儲存變更' : '建立任務'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TaskModal;
