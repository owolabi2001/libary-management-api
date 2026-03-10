import { Router } from 'express';
import { borrowController } from '../controllers/borrow.controller';
import { validate } from '../middlewares/validators/validate.middleware';
import { recordIdParamSchema } from '../middlewares/validators/param.validator';

const router: Router = Router();

router.patch(
  '/:recordId/return',
  validate(recordIdParamSchema, 'params'),
  borrowController.returnBook.bind(borrowController)
);

export default router;
