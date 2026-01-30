import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle, Clock, MoreVertical, Edit2, Trash2, ArrowRight, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { TAGS, QUADRANTS } from '../../constants';

export function TaskCard({
    task,
    onDragStart,
    onDragEnd,
    onToggleComplete,
    onDelete,
    onUpdateQuadrant,
    onEdit,
    onToggleSubtask,
    onAddSubtask,
    onDeleteSubtask
}) {
    const TagIcon = TAGS[task.tag]?.icon;
    const isExpired = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
    const [showMenu, setShowMenu] = useState(false);
    const [showSubtasks, setShowSubtasks] = useState(false);
    const [newSubtask, setNewSubtask] = useState('');
    const menuRef = useRef(null);

    // 計算子任務進度
    const subtaskProgress = task.subtasks?.length > 0
        ? Math.round((task.subtasks.filter(st => st.completed).length / task.subtasks.length) * 100)
        : null;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAddSubtask = (e) => {
        e.preventDefault();
        if (newSubtask.trim()) {
            onAddSubtask(task.id, newSubtask.trim());
            setNewSubtask('');
        }
    };

    const formatDueDate = (dateStr) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        const now = new Date();
        const diff = date - now;
        const hours = Math.floor(diff / (1000 * 60 * 60));

        if (hours < 0) return '已過期';
        if (hours < 1) return '即將到期';
        if (hours < 24) return `${hours}小時後`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days}天後`;
        return date.toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric' });
    };

    return (
        <div
            draggable
            onDragStart={(e) => onDragStart(e, task.id)}
            onDragEnd={onDragEnd}
            className={`
        group relative bg-white dark:bg-gray-800 p-3 rounded-xl shadow-sm 
        border-l-4 cursor-grab active:cursor-grabbing 
        hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200
        ${task.completed ? 'opacity-60' : ''}
        ${task.quadrant === 'q1' ? 'border-red-400' :
                    task.quadrant === 'q2' ? 'border-green-400' :
                        task.quadrant === 'q3' ? 'border-yellow-400' : 'border-gray-300'}
      `}
        >
            <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                    onClick={(e) => onToggleComplete(task.id, e)}
                    className={`mt-0.5 shrink-0 transition-all active:scale-90 ${task.completed ? 'text-green-500' : 'text-gray-300 hover:text-green-500'
                        }`}
                >
                    <CheckCircle className={`w-5 h-5 ${task.completed ? 'fill-green-100' : ''}`} />
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h4 className={`font-medium text-sm text-gray-800 dark:text-gray-200 mb-1 ${task.completed ? 'line-through text-gray-400' : ''
                        }`}>
                        {task.title}
                    </h4>

                    {/* Description */}
                    {task.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">
                            {task.description}
                        </p>
                    )}

                    {/* Meta Info */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        {TagIcon && (
                            <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md ${TAGS[task.tag].color}`}>
                                <TagIcon className="w-3 h-3" />
                                {TAGS[task.tag].label}
                            </span>
                        )}

                        {task.dueDate && (
                            <span className={`flex items-center gap-1 ${isExpired ? 'text-red-500 font-bold' : ''}`}>
                                <Clock className="w-3 h-3" />
                                {formatDueDate(task.dueDate)}
                            </span>
                        )}

                        {subtaskProgress !== null && (
                            <span className="flex items-center gap-1 text-indigo-500">
                                <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-indigo-500 rounded-full transition-all"
                                        style={{ width: `${subtaskProgress}%` }}
                                    />
                                </div>
                                <span className="text-[10px]">{subtaskProgress}%</span>
                            </span>
                        )}
                    </div>

                    {/* Subtasks Toggle */}
                    {task.subtasks?.length > 0 && (
                        <button
                            onClick={() => setShowSubtasks(!showSubtasks)}
                            className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            {showSubtasks ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                            {task.subtasks.length} 個子任務
                        </button>
                    )}

                    {/* Subtasks List */}
                    {showSubtasks && task.subtasks?.length > 0 && (
                        <div className="mt-2 pl-2 border-l-2 border-gray-200 dark:border-gray-700 space-y-1">
                            {task.subtasks.map(st => (
                                <div key={st.id} className="flex items-center gap-2 group/st">
                                    <button
                                        onClick={() => onToggleSubtask(task.id, st.id)}
                                        className={`shrink-0 ${st.completed ? 'text-green-500' : 'text-gray-300 hover:text-green-500'}`}
                                    >
                                        <CheckCircle className={`w-3.5 h-3.5 ${st.completed ? 'fill-green-100' : ''}`} />
                                    </button>
                                    <span className={`text-xs flex-1 ${st.completed ? 'line-through text-gray-400' : 'text-gray-600 dark:text-gray-300'}`}>
                                        {st.title}
                                    </span>
                                    <button
                                        onClick={() => onDeleteSubtask(task.id, st.id)}
                                        className="opacity-0 group-hover/st:opacity-100 text-gray-300 hover:text-red-500 transition-all"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {/* Add Subtask Input */}
                            <form onSubmit={handleAddSubtask} className="flex items-center gap-2 mt-2">
                                <Plus className="w-3.5 h-3.5 text-gray-300" />
                                <input
                                    type="text"
                                    value={newSubtask}
                                    onChange={(e) => setNewSubtask(e.target.value)}
                                    placeholder="新增子任務..."
                                    className="flex-1 text-xs bg-transparent border-none outline-none placeholder:text-gray-300 dark:placeholder:text-gray-600"
                                />
                            </form>
                        </div>
                    )}
                </div>

                {/* Action Menu */}
                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="p-1 rounded-md text-gray-300 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-gray-200 transition-colors"
                    >
                        <MoreVertical className="w-4 h-4" />
                    </button>

                    {showMenu && (
                        <div className="absolute right-0 top-6 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden animate-scale-in">
                            <div className="py-1">
                                <button
                                    onClick={() => { onEdit(task); setShowMenu(false); }}
                                    className="w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 flex items-center gap-2"
                                >
                                    <Edit2 className="w-3 h-3" /> 編輯
                                </button>

                                <div className="h-px bg-gray-100 dark:bg-gray-700 my-1" />
                                <div className="px-4 py-1 text-[10px] text-gray-400 uppercase font-bold">移動至</div>

                                {Object.values(QUADRANTS).filter(q => q.id !== task.quadrant).map(q => (
                                    <button
                                        key={q.id}
                                        onClick={() => { onUpdateQuadrant(task.id, q.id); setShowMenu(false); }}
                                        className="w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex items-center gap-2"
                                    >
                                        <ArrowRight className="w-3 h-3" /> {q.title}
                                    </button>
                                ))}

                                <div className="h-px bg-gray-100 dark:bg-gray-700 my-1" />
                                <button
                                    onClick={() => onDelete(task.id)}
                                    className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                                >
                                    <Trash2 className="w-3 h-3" /> 刪除
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TaskCard;
