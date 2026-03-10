import { Router } from 'express';
import { bookController } from '../controllers/book.controller';
import { borrowController } from '../controllers/borrow.controller';
import { validate } from '../middlewares/validators/validate.middleware';
import {
  createBookSchema,
  updateBookSchema,
  bookSearchSchema,
  paginationSchema,
} from '../middlewares/validators/book.validator';
import { borrowBookSchema } from '../middlewares/validators/borrow.validator';
import {
  idParamSchema,
  bookIdParamSchema,
} from '../middlewares/validators/param.validator';

const router: Router = Router();

// CRUD
router.post(
  '/',
  validate(createBookSchema, 'body'),
  bookController.create.bind(bookController)
);

router.get(
  '/',
  validate(paginationSchema, 'query'),
  bookController.getAll.bind(bookController)
);

router.get(
  '/search',
  validate(bookSearchSchema, 'query'),
  bookController.search.bind(bookController)
);

router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  bookController.getById.bind(bookController)
);

router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateBookSchema, 'body'),
  bookController.update.bind(bookController)
);

router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  bookController.delete.bind(bookController)
);

// Borrow actions
router.post(
  '/:bookId/borrow',
  validate(bookIdParamSchema, 'params'),
  validate(borrowBookSchema, 'body'),
  borrowController.borrow.bind(borrowController)
);

router.get(
  '/:bookId/history',
  validate(bookIdParamSchema, 'params'),
  validate(paginationSchema, 'query'),
  borrowController.getBookBorrowHistory.bind(borrowController)
);

export default router;
