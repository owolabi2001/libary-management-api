import { Request, Response, NextFunction } from 'express';
import { borrowService } from '../services/borrow.service';
import { sendSuccess, sendCreated } from '../middlewares/response.helper';

export class BorrowController {
  async borrow(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, borrowDays } = req.body;
      const record = await borrowService.borrowBook(req.params.bookId, userId, borrowDays);
      sendCreated(res, record, 'Book borrowed successfully');
    } catch (error) {
      next(error);
    }
  }

  async returnBook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const record = await borrowService.returnBook(req.params.recordId);
      sendSuccess(res, record, 'Book returned successfully');
    } catch (error) {
      next(error);
    }
  }

  async getUserActiveBorrows(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const records = await borrowService.getUserActiveBorrows(req.params.userId);
      sendSuccess(res, records);
    } catch (error) {
      next(error);
    }
  }

  async getUserBorrowHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await borrowService.getUserBorrowHistory(req.params.userId, { page, limit });
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getBookBorrowHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await borrowService.getBookBorrowHistory(req.params.bookId, { page, limit });
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}

export const borrowController = new BorrowController();
