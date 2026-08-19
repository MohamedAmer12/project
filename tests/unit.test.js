const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

describe('Unit Tests: Utilities', () => {
  test('AppError sets correct statusCode and status properties', () => {
    const err = new AppError('Resource Not Found', 404);
    expect(err.statusCode).toBe(404);
    expect(err.status).toBe('fail');
    expect(err.message).toBe('Resource Not Found');
  });

  test('asyncHandler catches rejected promises and passes error to next()', async () => {
    const mockReq = {};
    const mockRes = {};
    const mockNext = jest.fn();

    const fn = asyncHandler(async () => {
      throw new Error('Async Failure');
    });

    await fn(mockReq, mockRes, mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
  });
});