import React, { useState } from 'react';
import { Grid2X2 } from 'lucide-react';
import { TaskCard } from './TaskCard';

export function Quadrant({
    config,
    tasks,
    isPriority,
    onDragStart,
    onDragEnd,
    onDrop,
    onToggleComplete,
    onDelete,
    onUpdateQuadrant,
    onEdit,
    onToggleSubtask,
    onAddSubtask,
    onDeleteSubtask
}) {
    const [isDragOver, setIsDragOver] = useState(false);

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                onDrop(e, config.id);
            }}
            className={`
        relative flex flex-col rounded-2xl border-2 transition-all duration-300 overflow-hidden
        ${config.color} ${config.bg}
        ${isPriority ? 'shadow-lg ring-1 ring-green-400/50' : 'hover:shadow-md'}
        ${isDragOver ? 'ring-2 ring-indigo-400 ring-offset-2 scale-[1.02]' : ''}
      `}
        >
            {/* Header */}
            <div className="p-3 border-b border-gray-200/50 dark:border-gray-700/50 flex justify-between items-center bg-white/40 dark:bg-black/20 backdrop-blur-sm">
                <div>
                    <h2 className={`font-bold text-base lg:text-lg ${config.text} flex items-center gap-2`}>
                        {config.title}
                        {isPriority && (
                            <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                                核心重點
                            </span>
                        )}
                    </h2>
                    <p className="text-xs opacity-70 dark:text-gray-300 hidden sm:block">
                        {config.subtitle} · {config.desc}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 bg-white/50 dark:bg-black/30 px-2 py-1 rounded-full">
                        {tasks.length}
                    </span>
                </div>
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin">
                {tasks.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-sm opacity-40 italic space-y-2 py-8">
                        <div className="p-3 rounded-full bg-white/30 dark:bg-black/10">
                            <Grid2X2 className="w-6 h-6" />
                        </div>
                        <span>尚無任務</span>
                        <span className="text-xs">拖曳任務到這裡</span>
                    </div>
                ) : (
                    tasks.map(task => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onDragStart={onDragStart}
                            onDragEnd={onDragEnd}
                            onToggleComplete={onToggleComplete}
                            onDelete={onDelete}
                            onUpdateQuadrant={onUpdateQuadrant}
                            onEdit={onEdit}
                            onToggleSubtask={onToggleSubtask}
                            onAddSubtask={onAddSubtask}
                            onDeleteSubtask={onDeleteSubtask}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export default Quadrant;
