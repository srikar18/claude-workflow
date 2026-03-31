import { Router } from 'express';
import healthRouter from './health';
import usersRouter from './users';

const router = Router();

router.use(healthRouter);
router.use('/users', usersRouter);

export default router;
