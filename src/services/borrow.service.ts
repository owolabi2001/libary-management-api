import { IBorrowRecord } from '../models/borrow-record.model';
import { borrowRecordRepository, BorrowRecordRepository } from '../repositories/borrow-record.repository';
import { bookRepository, BookRepository } from '../repositories/book.repository';
import { userRepository, UserRepository } from '../repositories/user.repository';
import { PaginatedResult, PaginationQuery } from '../types';

export class BorrowService {
  constructor(
    private readonly borrowRecords: BorrowRecordRepository,
    private readonly books: BookRepository,
    private readonly users: UserRepository
  ) {}

  async borrowBook(bookId: string, userId: string, borrowDays: number): Promise<IBorrowRecord> {
    if (!Number.isInteger(borrowDays) || borrowDays < 1) {
      throw new Error('borrowDays must be a positive integer');
    }

    // Ensure both user and book exist
    const [book, user] = await Promise.all([
      this.books.findById(bookId),
      this.users.findById(userId),
    ]);

    if (!book) throw new Error(`Book with ID "${bookId}" not found`);
    if (!user) throw new Error(`User with ID "${userId}" not found`);
    if (!book.isAvailable) throw new Error(`Book "${book.title}" is currently unavailable`);

    // Calculate UTC due date
    const borrowedAt = new Date();
    const dueDate = new Date(borrowedAt);
    dueDate.setUTCDate(dueDate.getUTCDate() + borrowDays);

    // Mark book as unavailable and create borrow record atomically
    await this.books.setAvailability(bookId, false);

    const record = await this.borrowRecords.create({
      userId: user._id,
      bookId: book._id,
      borrowedAt,
      dueDate,
    });

    return record;
  }

  async returnBook(recordId: string): Promise<IBorrowRecord> {
    const record = await this.borrowRecords.findById(recordId);
    if (!record) throw new Error(`Borrow record with ID "${recordId}" not found`);
    if (record.status === 'returned') throw new Error('This book has already been returned');

    const [updatedRecord] = await Promise.all([
      this.borrowRecords.markReturned(recordId),
      this.books.setAvailability(record.bookId.toString(), true),
    ]);

    if (!updatedRecord) throw new Error('Failed to update borrow record');
    return updatedRecord;
  }

  async getUserActiveBorrows(userId: string): Promise<IBorrowRecord[]> {
    const user = await this.users.findById(userId);
    if (!user) throw new Error(`User with ID "${userId}" not found`);

    return this.borrowRecords.findActiveByUserId(userId);
  }

  async getUserBorrowHistory(
    userId: string,
    pagination: PaginationQuery
  ): Promise<PaginatedResult<IBorrowRecord>> {
    const user = await this.users.findById(userId);
    if (!user) throw new Error(`User with ID "${userId}" not found`);

    return this.borrowRecords.findHistoryByUserId(userId, pagination);
  }

  async getBookBorrowHistory(
    bookId: string,
    pagination: PaginationQuery
  ): Promise<PaginatedResult<IBorrowRecord>> {
    const book = await this.books.findById(bookId);
    if (!book) throw new Error(`Book with ID "${bookId}" not found`);

    return this.borrowRecords.findHistoryByBookId(bookId, pagination);
  }
}

export const borrowService = new BorrowService(
  borrowRecordRepository,
  bookRepository,
  userRepository
);
