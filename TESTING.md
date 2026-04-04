# Unit Testing Guide

## Overview

This project uses **Jest** for unit testing with TypeScript support via `ts-jest`.

## Setup

The test infrastructure has been configured with:
- **Jest**: Testing framework
- **ts-jest**: TypeScript support for Jest
- **@types/jest**: TypeScript definitions for Jest

## Running Tests

```bash
# Run all tests once
pnpm test

# Run tests in watch mode (re-runs on file changes)
pnpm test:watch

# Run tests with coverage report
pnpm test:coverage
```

## Test Structure

Tests are organized in `__tests__` directories alongside source files:

```
src/
  services/
    book.service.ts
    __tests__/
      book.service.test.ts
```

## Book Service Tests

The `book.service.test.ts` file contains comprehensive tests for all BookService methods:

### createBook
- ✅ Creates a book successfully when ISBN is unique
- ✅ Throws error when ISBN already exists

### getBookById
- ✅ Returns a book when found
- ✅ Throws error when book is not found

### getAllBooks
- ✅ Returns paginated books
- ✅ Returns empty paginated result when no books exist

### searchBooks
- ✅ Searches books successfully
- ✅ Returns empty results when no books match search

### updateBook
- ✅ Updates a book successfully
- ✅ Updates book with new ISBN if unique
- ✅ Throws error when updating with existing ISBN of another book
- ✅ Allows updating with same ISBN for the same book
- ✅ Throws error when book to update is not found

### deleteBook
- ✅ Deletes a book successfully
- ✅ Throws error when book to delete is not found

## Mocking Strategy

The tests use Jest's mocking capabilities to:
- Mock the `BookRepository` dependency
- Test service logic in isolation
- Verify correct repository method calls
- Test various scenarios and edge cases

## Coverage

Current test coverage for BookService: **100%**

To view detailed coverage:

```bash
pnpm test:coverage
```

Coverage reports are generated in the `coverage/` directory.

## Best Practices

1. **Isolation**: Each test is independent and doesn't rely on other tests
2. **Clear naming**: Test names clearly describe what is being tested
3. **Arrange-Act-Assert**: Tests follow the AAA pattern
4. **Mocking**: Dependencies are mocked to test service logic in isolation
5. **Edge cases**: Tests cover both success and error scenarios
