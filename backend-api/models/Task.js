import crypto from 'node:crypto';
import mongoose from 'mongoose';

const { Schema } = mongoose;

const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
const SUBTASK_STATUSES = ['PENDING', 'COMPLETED'];

const subtaskSchema = new Schema(
    {
        id: {
            type: String,
            required: true,
            default: () => crypto.randomUUID(),
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: SUBTASK_STATUSES,
            default: 'PENDING',
            required: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const taskSchema = new Schema(
    {
        userId: {
            type: Number,
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        priority: {
            type: String,
            enum: TASK_PRIORITIES,
            default: 'MEDIUM',
            required: true,
        },
        status: {
            type: String,
            enum: TASK_STATUSES,
            default: 'PENDING',
            required: true,
        },
        dueDate: {
            type: Date,
        },
        subtasks: {
            type: [subtaskSchema],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

const Task = mongoose.model('Task', taskSchema);

export {
    Task,
    taskSchema,
    subtaskSchema,
    TASK_PRIORITIES,
    TASK_STATUSES,
    SUBTASK_STATUSES,
};
