import React from 'react';
import { QUADRANTS } from '../../constants';
import { Quadrant } from '../tasks/Quadrant';

export function MatrixView({
    tasksByQuadrant,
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
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 grid-rows-2 gap-4 h-full pb-2">
            <Quadrant
                config={QUADRANTS.q1}
                tasks={tasksByQuadrant.q1}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDrop={onDrop}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
                onUpdateQuadrant={onUpdateQuadrant}
                onEdit={onEdit}
                onToggleSubtask={onToggleSubtask}
                onAddSubtask={onAddSubtask}
                onDeleteSubtask={onDeleteSubtask}
            />
            <Quadrant
                config={QUADRANTS.q2}
                tasks={tasksByQuadrant.q2}
                isPriority={true}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDrop={onDrop}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
                onUpdateQuadrant={onUpdateQuadrant}
                onEdit={onEdit}
                onToggleSubtask={onToggleSubtask}
                onAddSubtask={onAddSubtask}
                onDeleteSubtask={onDeleteSubtask}
            />
            <Quadrant
                config={QUADRANTS.q3}
                tasks={tasksByQuadrant.q3}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDrop={onDrop}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
                onUpdateQuadrant={onUpdateQuadrant}
                onEdit={onEdit}
                onToggleSubtask={onToggleSubtask}
                onAddSubtask={onAddSubtask}
                onDeleteSubtask={onDeleteSubtask}
            />
            <Quadrant
                config={QUADRANTS.q4}
                tasks={tasksByQuadrant.q4}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDrop={onDrop}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
                onUpdateQuadrant={onUpdateQuadrant}
                onEdit={onEdit}
                onToggleSubtask={onToggleSubtask}
                onAddSubtask={onAddSubtask}
                onDeleteSubtask={onDeleteSubtask}
            />
        </div>
    );
}

export default MatrixView;
