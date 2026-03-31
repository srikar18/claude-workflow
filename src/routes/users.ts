import { Router, Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';

interface User {
  id: number;
  name: string;
  age: number;
  hobbies: string[];
}

let users: User[] = [];
let nextId = 1;

const router = Router();

// GET /api/users
router.get('/', (_req: Request, res: Response) => {
  res.json(users);
});

// GET /api/users/:id
router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  const user = users.find(u => u.id === Number(req.params.id));
  if (!user) {
    const err: AppError = Object.assign(new Error('User not found'), { statusCode: 404 });
    return next(err);
  }
  res.json(user);
});

// POST /api/users
router.post('/', (req: Request, res: Response, next: NextFunction) => {
  const { name, age, hobbies } = req.body;
  if (!name || age === undefined || !Array.isArray(hobbies)) {
    const err: AppError = Object.assign(
      new Error('name, age, and hobbies (array) are required'),
      { statusCode: 400 }
    );
    return next(err);
  }
  const user: User = { id: nextId++, name, age, hobbies };
  users.push(user);
  res.status(201).json(user);
});

// PUT /api/users/:id
router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  const index = users.findIndex(u => u.id === Number(req.params.id));
  if (index === -1) {
    const err: AppError = Object.assign(new Error('User not found'), { statusCode: 404 });
    return next(err);
  }
  const { name, age, hobbies } = req.body;
  if (!name || age === undefined || !Array.isArray(hobbies)) {
    const err: AppError = Object.assign(
      new Error('name, age, and hobbies (array) are required'),
      { statusCode: 400 }
    );
    return next(err);
  }
  users[index] = { ...users[index], name, age, hobbies };
  res.json(users[index]);
});

// DELETE /api/users/:id
router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  const index = users.findIndex(u => u.id === Number(req.params.id));
  if (index === -1) {
    const err: AppError = Object.assign(new Error('User not found'), { statusCode: 404 });
    return next(err);
  }
  users.splice(index, 1);
  res.status(204).send();
});

export default router;
