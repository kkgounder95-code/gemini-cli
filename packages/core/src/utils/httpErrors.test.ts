/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import { getErrorStatus } from './httpErrors.js';

describe('getErrorStatus', () => {
  it('should extract status from an object with a numeric status property', () => {
    expect(getErrorStatus({ status: 404 })).toBe(404);
  });

  it('should return undefined if status is not a number', () => {
    expect(getErrorStatus({ status: '404' })).toBeUndefined();
    expect(getErrorStatus({ status: null })).toBeUndefined();
    expect(getErrorStatus({ status: {} })).toBeUndefined();
  });

  it('should extract status from an Axios-like error object with response.status', () => {
    expect(getErrorStatus({ response: { status: 500 } })).toBe(500);
  });

  it('should return undefined if response.status is not a number', () => {
    expect(getErrorStatus({ response: { status: '500' } })).toBeUndefined();
    expect(getErrorStatus({ response: { status: null } })).toBeUndefined();
    expect(getErrorStatus({ response: { status: {} } })).toBeUndefined();
  });

  it('should return undefined for invalid or missing response objects', () => {
    expect(getErrorStatus({ response: null })).toBeUndefined();
    expect(getErrorStatus({ response: 'string' })).toBeUndefined();
    expect(getErrorStatus({ response: {} })).toBeUndefined();
  });

  it('should return undefined for non-object errors', () => {
    expect(getErrorStatus(null)).toBeUndefined();
    expect(getErrorStatus(undefined)).toBeUndefined();
    expect(getErrorStatus('string error')).toBeUndefined();
    expect(getErrorStatus(123)).toBeUndefined();
    expect(getErrorStatus(true)).toBeUndefined();
  });

  it('should return undefined for objects without status or response properties', () => {
    expect(getErrorStatus({})).toBeUndefined();
    expect(getErrorStatus({ message: 'Error occurred' })).toBeUndefined();
  });

  it('should prioritize top-level status over response.status', () => {
    expect(getErrorStatus({ status: 401, response: { status: 403 } })).toBe(401);
  });
});
