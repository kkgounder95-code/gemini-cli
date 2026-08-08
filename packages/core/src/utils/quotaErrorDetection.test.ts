/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
import { describe, it, expect } from 'vitest';
import { isApiError } from './quotaErrorDetection.js';

describe('isApiError', () => {
  it('should return true for a valid ApiError', () => {
    const validError = {
      error: {
        code: 400,
        message: 'Bad Request',
        status: 'INVALID_ARGUMENT',
        details: [],
      },
    };
    expect(isApiError(validError)).toBe(true);
  });

  it('should return false for null', () => {
    expect(isApiError(null)).toBe(false);
  });

  it('should return false for undefined', () => {
    expect(isApiError(undefined)).toBe(false);
  });

  it('should return false for primitive types', () => {
    expect(isApiError('error')).toBe(false);
    expect(isApiError(123)).toBe(false);
    expect(isApiError(true)).toBe(false);
  });

  it('should return false for objects without an error property', () => {
    expect(isApiError({ someOtherProp: 'value' })).toBe(false);
  });

  it('should return false if error property is null', () => {
    expect(isApiError({ error: null })).toBe(false);
  });

  it('should return false if error property is not an object', () => {
    expect(isApiError({ error: 'string error' })).toBe(false);
  });

  it('should return false if error property is missing code', () => {
    const invalidError = {
      error: {
        message: 'Bad Request',
        status: 'INVALID_ARGUMENT',
      },
    };
    expect(isApiError(invalidError)).toBe(false);
  });

  it('should return false if error.code is not a number', () => {
    const invalidError = {
      error: {
        code: '400',
        message: 'Bad Request',
        status: 'INVALID_ARGUMENT',
      },
    };
    expect(isApiError(invalidError)).toBe(false);
  });

  it('should return false if error property is missing message', () => {
    const invalidError = {
      error: {
        code: 400,
        status: 'INVALID_ARGUMENT',
      },
    };
    expect(isApiError(invalidError)).toBe(false);
  });

  it('should return false if error.message is not a string', () => {
    const invalidError = {
      error: {
        code: 400,
        message: 123,
        status: 'INVALID_ARGUMENT',
      },
    };
    expect(isApiError(invalidError)).toBe(false);
  });

  it('should return false if error property is missing status', () => {
    const invalidError = {
      error: {
        code: 400,
        message: 'Bad Request',
      },
    };
    expect(isApiError(invalidError)).toBe(false);
  });

  it('should return false if error.status is not a string', () => {
    const invalidError = {
      error: {
        code: 400,
        message: 'Bad Request',
        status: 400,
      },
    };
    expect(isApiError(invalidError)).toBe(false);
  });
});
