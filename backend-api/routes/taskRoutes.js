import express from 'express';
import TaskController from '../controllers/TaskController.js';
import SubtaskController from '../controllers/SubtaskController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/', (req, res) => TaskController.create(req, res));
router.get('/', (req, res) => TaskController.list(req, res));
router.get('/:id', (req, res) => TaskController.getById(req, res));
router.put('/:id', (req, res) => TaskController.update(req, res));
router.delete('/:id', (req, res) => TaskController.delete(req, res));

router.post('/:id/subtasks', (req, res) => SubtaskController.add(req, res));
router.put('/:id/subtasks/:subtaskId', (req, res) => SubtaskController.update(req, res));
router.delete('/:id/subtasks/:subtaskId', (req, res) => SubtaskController.delete(req, res));

export default router;
