import { BorrowRecord, IBorrowRecord } from '../models/borrow-record.model';
import { BaseRepository } from './base.repository';
import { PaginatedResult, PaginationQuery } from '../types';

export class BorrowRecordRepository extends BaseRepository<IBorrowRecord> {
  constructor() {
    super(BorrowRecord);
  }

  async findActiveByBookId(bookId: string): Promise<IBorrowRecord | null> {
    return this.model.findOne({ bookId, status: 'active' }).exec();
  }

  async findActiveByUserId(userId: string): Promise<IBorrowRecord[]> {
    return this.model.find({ userId, status: 'active' }).populate('bookId').exec();
  }

  async findHistoryByUserId(
    userId: string,
    pagination: PaginationQuery
  ): Promise<PaginatedResult<IBorrowRecord>> {
    return this.paginate({ userId }, pagination);
  }

  async findHistoryByBookId(
    bookId: string,
    pagination: PaginationQuery
  ): Promise<PaginatedResult<IBorrowRecord>> {
    return this.paginate({ bookId }, pagination);
  }

  async markReturned(recordId: string): Promise<IBorrowRecord | null> {
    return this.model
      .findByIdAndUpdate(
        recordId,
        {
          $set: {
            status: 'returned',
            returnedAt: new Date(), // stored as UTC
          },
        },
        { new: true }
      )
      .exec();
  }
}

export const borrowRecordRepository = new BorrowRecordRepository();
