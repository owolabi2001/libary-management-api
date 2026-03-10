import { Router, Request, Response, NextFunction } from 'express';
import { userRepository } from '../repositories/user.repository';
import { borrowController } from '../controllers/borrow.controller';
import { sendSuccess } from '../middlewares/response.helper';
import { validate } from '../middlewares/validators/validate.middleware';
import { paginationSchema } from '../middlewares/validators/book.validator';
import {
  idParamSchema,
  userIdParamSchema,
} from '../middlewares/validators/param.validator';

const router: Router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await userRepository.findAll();
    sendSuccess(res, users);
  } catch (error) {
    next(error);
  }
});

router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await userRepository.findById(req.params.id);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/:userId/borrows',
  validate(userIdParamSchema, 'params'),
  borrowController.getUserActiveBorrows.bind(borrowController)
);

router.get(
  '/:userId/history',
  validate(userIdParamSchema, 'params'),
  validate(paginationSchema, 'query'),
  borrowController.getUserBorrowHistory.bind(borrowController)
);

export default router;
