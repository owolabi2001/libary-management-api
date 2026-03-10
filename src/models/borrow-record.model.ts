import { Schema, model, Document, Types } from 'mongoose';

export type BorrowStatus = 'active' | 'returned';

export interface IBorrowRecord extends Document {
  userId: Types.ObjectId;
  bookId: Types.ObjectId;
  borrowedAt: Date;
  dueDate: Date;
  returnedAt: Date | null;
  status: BorrowStatus;
}

const borrowRecordSchema = new Schema<IBorrowRecord>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    bookId: {
      type: Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book ID is required'],
      index: true,
    },
    // All datetimes stored in UTC
    borrowedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    returnedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'returned'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

export const BorrowRecord = model<IBorrowRecord>('BorrowRecord', borrowRecordSchema);
