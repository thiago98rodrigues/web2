import mongoose from 'mongoose';
import { Task, TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

function buildTaskPayload(body, { isCreate }) {
    const { title, description, priority, status, dueDate } = body ?? {};
    const data = {};

    if (isCreate || title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return { error: 'O título da tarefa é obrigatório.' };
        }
        data.title = title.trim();
    }

    if (description !== undefined) {
        if (description === null) {
            data.description = '';
        } else if (typeof description === 'string') {
            data.description = description.trim();
        } else {
            return { error: 'A descrição deve ser um texto.' };
        }
    }

    if (priority !== undefined) {
        if (!TASK_PRIORITIES.includes(priority)) {
            return {
                error: `Prioridade inválida. Valores permitidos: ${TASK_PRIORITIES.join(', ')}.`,
            };
        }
        data.priority = priority;
    }

    if (status !== undefined) {
        if (!TASK_STATUSES.includes(status)) {
            return {
                error: `Status inválido. Valores permitidos: ${TASK_STATUSES.join(', ')}.`,
            };
        }
        data.status = status;
    }

    if (dueDate !== undefined) {
        if (dueDate === null || dueDate === '') {
            data.dueDate = null;
        } else {
            const parsedDate = new Date(dueDate);
            if (Number.isNaN(parsedDate.getTime())) {
                return { error: 'Data de vencimento inválida.' };
            }
            data.dueDate = parsedDate;
        }
    }

    if (!isCreate && Object.keys(data).length === 0) {
        return { error: 'Informe ao menos um campo válido para atualização.' };
    }

    return { data };
}

const TaskController = {
    async create(req, res) {
        try {
            const { data, error } = buildTaskPayload(req.body, { isCreate: true });
            if (error) {
                return res.status(400).json({ error });
            }

            const task = await Task.create({
                ...data,
                userId: req.userId,
            });

            return res.status(201).json(task);
        } catch (error) {
            if (error?.name === 'ValidationError') {
                return res.status(400).json({ error: 'Dados inválidos para criação da tarefa.' });
            }

            console.error('Erro ao criar tarefa:', error.message);
            return res.status(500).json({ error: 'Erro interno ao criar tarefa.' });
        }
    },

    async list(req, res) {
        try {
            const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
            return res.status(200).json(tasks);
        } catch (error) {
            console.error('Erro ao listar tarefas:', error.message);
            return res.status(500).json({ error: 'Erro interno ao listar tarefas.' });
        }
    },

    async getById(req, res) {
        try {
            const { id } = req.params;
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ error: 'ID de tarefa inválido.' });
            }

            const task = await Task.findOne({ _id: id, userId: req.userId });
            if (!task) {
                return res.status(404).json({ error: 'Tarefa não encontrada.' });
            }

            return res.status(200).json(task);
        } catch (error) {
            console.error('Erro ao consultar tarefa:', error.message);
            return res.status(500).json({ error: 'Erro interno ao consultar tarefa.' });
        }
    },

    async update(req, res) {
        try {
            const { id } = req.params;
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ error: 'ID de tarefa inválido.' });
            }

            const { data, error } = buildTaskPayload(req.body, { isCreate: false });
            if (error) {
                return res.status(400).json({ error });
            }

            const task = await Task.findOneAndUpdate(
                { _id: id, userId: req.userId },
                { $set: data },
                { new: true, runValidators: true }
            );

            if (!task) {
                return res.status(404).json({ error: 'Tarefa não encontrada.' });
            }

            return res.status(200).json(task);
        } catch (error) {
            if (error?.name === 'ValidationError' || error?.name === 'CastError') {
                return res.status(400).json({ error: 'Dados inválidos para atualização da tarefa.' });
            }

            console.error('Erro ao atualizar tarefa:', error.message);
            return res.status(500).json({ error: 'Erro interno ao atualizar tarefa.' });
        }
    },

    async delete(req, res) {
        try {
            const { id } = req.params;
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({ error: 'ID de tarefa inválido.' });
            }

            const task = await Task.findOneAndDelete({ _id: id, userId: req.userId });
            if (!task) {
                return res.status(404).json({ error: 'Tarefa não encontrada.' });
            }

            return res.status(200).json({ message: 'Tarefa excluída com sucesso.' });
        } catch (error) {
            console.error('Erro ao excluir tarefa:', error.message);
            return res.status(500).json({ error: 'Erro interno ao excluir tarefa.' });
        }
    },
};

export default TaskController;
