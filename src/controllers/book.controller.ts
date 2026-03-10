import { Request, Response, NextFunction } from 'express';
import { bookService } from '../services/book.service';
import { sendSuccess, sendCreated } from '../middlewares/response.helper';

export class BookController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const book = await bookService.createBook(req.body);
      sendCreated(res, book, 'Book created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await bookService.getAllBooks({ page, limit });
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async search(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { title, author, isbn, genre, page, limit } = req.query;
      const result = await bookService.searchBooks({
        title: title as string,
        author: author as string,
        isbn: isbn as string,
        genre: genre as string,
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
      });
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const book = await bookService.getBookById(req.params.id);
      sendSuccess(res, book);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const book = await bookService.updateBook(req.params.id, req.body);
      sendSuccess(res, book, 'Book updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await bookService.deleteBook(req.params.id);
      sendSuccess(res, null, 'Book deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

export const bookController = new BookController();
