/**
 * @license
 * Copyright 2024 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { isBinaryAvailable } from './binaryCheck.js';
import { sync as commandExistsSync } from 'command-exists';

vi.mock('command-exists', () => ({
  sync: vi.fn(),
}));

describe('binaryCheck', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('isBinaryAvailable', () => {
    it('should return true if commandExistsSync returns true', () => {
      vi.mocked(commandExistsSync).mockReturnValue(true);

      const result = isBinaryAvailable('node');

      expect(result).toBe(true);
      expect(commandExistsSync).toHaveBeenCalledWith('node');
    });

    it('should return false if commandExistsSync returns false', () => {
      vi.mocked(commandExistsSync).mockReturnValue(false);

      const result = isBinaryAvailable('nonexistent-binary');

      expect(result).toBe(false);
      expect(commandExistsSync).toHaveBeenCalledWith('nonexistent-binary');
    });
  });
});
