import { FilterQuery } from 'mongoose';
import { Book, IBook } from '../models/book.model';
import { BaseRepository } from './base.repository';
import { BookSearchQuery, PaginatedResult } from '../types';

export class BookRepository extends BaseRepository<IBook> {
  constructor() {
    super(Book);
  }

  async findByIsbn(isbn: string): Promise<IBook | null> {
    return this.model.findOne({ isbn }).exec();
  }

  async search(query: BookSearchQuery): Promise<PaginatedResult<IBook>> {
    const { title, author, isbn, genre, page, limit } = query;

    const filter: FilterQuery<IBook> = {};

    if (title) filter.title = { $regex: title, $options: 'i' };
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (isbn) filter.isbn = { $regex: isbn, $options: 'i' };
    if (genre) filter.genre = { $regex: genre, $options: 'i' };

    return this.paginate(filter, { page, limit });
  }

  async setAvailability(bookId: string, isAvailable: boolean): Promise<IBook | null> {
    return this.model
      .findByIdAndUpdate(bookId, { $set: { isAvailable } }, { new: true })
      .exec();
  }
}

export const bookRepository = new BookRepository();
