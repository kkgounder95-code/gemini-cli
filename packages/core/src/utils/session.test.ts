/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import { createSessionId } from './session.js';

describe('createSessionId', () => {
  it('should return a valid UUID string', () => {
    const sessionId = createSessionId();
    expect(typeof sessionId).toBe('string');

    // UUID v4 regex
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(sessionId).toMatch(uuidRegex);
  });

  it('should return unique UUIDs on subsequent calls', () => {
    const sessionId1 = createSessionId();
    const sessionId2 = createSessionId();
    expect(sessionId1).not.toBe(sessionId2);
  });
});
