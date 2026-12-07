import mongoose from 'mongoose';
import { Task, SUBTASK_STATUSES } from '../models/Task.js';

function validateSubtaskPayload(body, { isCreate }) {
    const payload = body ?? {};

    if (payload.subtasks !== undefined) {
        return { error: 'Subtarefas não podem conter outras subtarefas.' };
    }

    const { title, status } = payload;
    const data = {};

    if (isCreate || title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return { error: 'O título da subtarefa é obrigatório.' };
        }
        data.title = title.trim();
    }

    if (status !== undefined) {
        if (!SUBTASK_STATUSES.includes(status)) {
            return {
                error: `Status inválido para subtarefa. Valores permitidos: ${SUBTASK_STATUSES.join(', ')}.`,
            };
        }
        data.status = status;
    }

    if (!isCreate && Object.keys(data).length === 0) {
        return { error: 'Informe ao menos título ou status válido para atualizar a subtarefa.' };
    }

    return { data };
}

async function findOwnedTask(taskId, userId, res) {
    if (!mongoose.isValidObjectId(taskId)) {
        res.status(400).json({ error: 'ID de tarefa inválido.' });
        return null;
    }

    const task = await Task.findOne({ _id: taskId, userId });
    if (!task) {
        res.status(404).json({ error: 'Tarefa não encontrada.' });
        return null;
    }

    return task;
}

const SubtaskController = {
    async add(req, res) {
        try {
            const { data, error } = validateSubtaskPayload(req.body, { isCreate: true });
            if (error) {
                return res.status(400).json({ error });
            }

            const task = await findOwnedTask(req.params.id, req.userId, res);
            if (!task) {
                return undefined;
            }

            task.subtasks.push(data);
            await task.save();

            const createdSubtask = task.subtasks[task.subtasks.length - 1];
            return res.status(201).json(createdSubtask);
        } catch (error) {
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ error: 'Dados inválidos para criação da subtarefa.' });
            }

            console.error('Erro ao adicionar subtarefa:', error.message);
            return res.status(500).json({ error: 'Erro interno ao adicionar subtarefa.' });
        }
    },

    async update(req, res) {
        try {
            const subtaskId = typeof req.params.subtaskId === 'string' ? req.params.subtaskId.trim() : '';
            if (!subtaskId) {
                return res.status(400).json({ error: 'ID de subtarefa inválido.' });
            }

            const { data, error } = validateSubtaskPayload(req.body, { isCreate: false });
            if (error) {
                return res.status(400).json({ error });
            }

            const task = await findOwnedTask(req.params.id, req.userId, res);
            if (!task) {
                return undefined;
            }

            const subtask = task.subtasks.find((item) => item.id === subtaskId);
            if (!subtask) {
                return res.status(404).json({ error: 'Subtarefa não encontrada.' });
            }

            if (data.title !== undefined) {
                subtask.title = data.title;
            }
            if (data.status !== undefined) {
                subtask.status = data.status;
            }

            await task.save();
            return res.status(200).json(subtask);
        } catch (error) {
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ error: 'Dados inválidos para atualização da subtarefa.' });
            }

            console.error('Erro ao atualizar subtarefa:', error.message);
            return res.status(500).json({ error: 'Erro interno ao atualizar subtarefa.' });
        }
    },

    async delete(req, res) {
        try {
            const subtaskId = typeof req.params.subtaskId === 'string' ? req.params.subtaskId.trim() : '';
            if (!subtaskId) {
                return res.status(400).json({ error: 'ID de subtarefa inválido.' });
            }

            const task = await findOwnedTask(req.params.id, req.userId, res);
            if (!task) {
                return undefined;
            }

            const index = task.subtasks.findIndex((item) => item.id === subtaskId);
            if (index === -1) {
                return res.status(404).json({ error: 'Subtarefa não encontrada.' });
            }

            task.subtasks.splice(index, 1);
            await task.save();

            return res.status(200).json({ message: 'Subtarefa excluída com sucesso.' });
        } catch (error) {
            console.error('Erro ao excluir subtarefa:', error.message);
            return res.status(500).json({ error: 'Erro interno ao excluir subtarefa.' });
        }
    },
};

export default SubtaskController;
