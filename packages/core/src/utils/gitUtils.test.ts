/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { getAbsoluteGitDir, isGitRepository, findGitRoot } from './gitUtils.js';
import * as shellUtils from './shell-utils.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

vi.mock('./shell-utils.js', () => ({
  spawnAsync: vi.fn(),
}));

vi.mock('node:fs', () => ({
  existsSync: vi.fn(),
}));

describe('gitUtils', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('getAbsoluteGitDir', () => {
    it('should return trimmed stdout from git rev-parse', async () => {
      vi.mocked(shellUtils.spawnAsync).mockResolvedValueOnce({
        stdout: '/mock/absolute/git/dir\n',
        stderr: '',
        status: 0,
        signal: null,
      } as any);

      const result = await getAbsoluteGitDir('/test/cwd');

      expect(shellUtils.spawnAsync).toHaveBeenCalledWith(
        'git',
        ['rev-parse', '--absolute-git-dir'],
        { cwd: '/test/cwd' }
      );
      expect(result).toBe('/mock/absolute/git/dir');
    });

    it('should propagate errors from spawnAsync', async () => {
      const error = new Error('spawn failed');
      vi.mocked(shellUtils.spawnAsync).mockRejectedValueOnce(error);

      await expect(getAbsoluteGitDir('/test/cwd')).rejects.toThrow('spawn failed');
    });
  });

  describe('isGitRepository', () => {
    it('should return true if .git exists in the current directory', () => {
      vi.mocked(fs.existsSync).mockImplementation((p) => {
        return (p as string).endsWith('.git');
      });

      expect(isGitRepository('/some/dir')).toBe(true);
    });

    it('should return true if .git exists in a parent directory', () => {
      vi.mocked(fs.existsSync).mockImplementation((p) => {
        return p === path.resolve('/some/.git'); // only /some/.git exists
      });

      expect(isGitRepository('/some/dir/subdir')).toBe(true);
    });

    it('should return false if .git does not exist in any parent directory', () => {
      vi.mocked(fs.existsSync).mockReturnValue(false);

      expect(isGitRepository('/some/dir')).toBe(false);
    });

    it('should return false if an error occurs', () => {
        vi.mocked(fs.existsSync).mockImplementation(() => {
            throw new Error("FS Error");
        });

        expect(isGitRepository('/some/dir')).toBe(false);
    });
  });

  describe('findGitRoot', () => {
    it('should return the current directory if .git exists', () => {
      vi.mocked(fs.existsSync).mockImplementation((p) => {
        return (p as string).endsWith('.git');
      });

      expect(findGitRoot('/some/dir')).toBe(path.resolve('/some/dir'));
    });

    it('should return the parent directory if .git exists there', () => {
      vi.mocked(fs.existsSync).mockImplementation((p) => {
        return p === path.resolve('/some/.git');
      });

      expect(findGitRoot('/some/dir/subdir')).toBe(path.resolve('/some'));
    });

    it('should return null if .git does not exist in any parent directory', () => {
      vi.mocked(fs.existsSync).mockReturnValue(false);

      expect(findGitRoot('/some/dir')).toBeNull();
    });

    it('should return null if an error occurs', () => {
        vi.mocked(fs.existsSync).mockImplementation(() => {
            throw new Error("FS Error");
        });

        expect(findGitRoot('/some/dir')).toBeNull();
    });
  });
});
