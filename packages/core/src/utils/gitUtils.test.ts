/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it, vi, beforeEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  getAbsoluteGitDir,
  isGitRepository,
  findGitRoot,
} from './gitUtils.js';
import { spawnAsync } from './shell-utils.js';

vi.mock('node:fs', () => ({
  existsSync: vi.fn(),
}));

vi.mock('./shell-utils.js', () => ({
  spawnAsync: vi.fn(),
}));

describe('gitUtils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAbsoluteGitDir', () => {
    it('should return the absolute git directory', async () => {
      vi.mocked(spawnAsync).mockResolvedValue({
        stdout: '/path/to/repo/.git\n',
        stderr: '',
      });

      const result = await getAbsoluteGitDir('/path/to/repo/subdir');
      expect(result).toBe('/path/to/repo/.git');
      expect(spawnAsync).toHaveBeenCalledWith(
        'git',
        ['rev-parse', '--absolute-git-dir'],
        { cwd: '/path/to/repo/subdir' },
      );
    });
  });

  describe('isGitRepository', () => {
    it('should return true when .git exists in the current directory', () => {
      const mockExistsSync = vi.mocked(fs.existsSync);
      mockExistsSync.mockImplementation((p) => {
        return typeof p === 'string' && p.endsWith(path.join('repo', '.git'));
      });

      expect(isGitRepository(path.join('/', 'path', 'to', 'repo'))).toBe(true);
    });

    it('should return true when .git exists in a parent directory', () => {
      const mockExistsSync = vi.mocked(fs.existsSync);
      mockExistsSync.mockImplementation((p) => {
        return typeof p === 'string' && p.endsWith(path.join('repo', '.git'));
      });

      expect(
        isGitRepository(path.join('/', 'path', 'to', 'repo', 'subdir', 'subsubdir')),
      ).toBe(true);
    });

    it('should return false when .git does not exist in any parent directory', () => {
      vi.mocked(fs.existsSync).mockReturnValue(false);

      expect(isGitRepository(path.join('/', 'path', 'to', 'notrepo'))).toBe(
        false,
      );
    });

    it('should return false when a filesystem error occurs', () => {
      vi.mocked(fs.existsSync).mockImplementation(() => {
        throw new Error('EACCES: permission denied');
      });

      expect(isGitRepository('/restricted/dir')).toBe(false);
    });
  });

  describe('findGitRoot', () => {
    it('should return the current directory when .git exists in it', () => {
      const startDir = path.join('/', 'path', 'to', 'repo');
      const mockExistsSync = vi.mocked(fs.existsSync);
      mockExistsSync.mockImplementation((p) => {
        return typeof p === 'string' && p.endsWith(path.join('repo', '.git'));
      });

      const result = findGitRoot(startDir);
      // Windows path resolution could convert this to C:\path\to\repo or similar depending on environment
      expect(result?.endsWith(path.join('path', 'to', 'repo'))).toBe(true);
    });

    it('should return the parent directory when .git exists in it', () => {
      const repoDir = path.join('/', 'path', 'to', 'repo');
      const startDir = path.join(repoDir, 'subdir', 'subsubdir');
      const mockExistsSync = vi.mocked(fs.existsSync);
      mockExistsSync.mockImplementation((p) => {
        return typeof p === 'string' && p.endsWith(path.join('repo', '.git'));
      });

      const result = findGitRoot(startDir);
      expect(result?.endsWith(path.join('path', 'to', 'repo'))).toBe(true);
    });

    it('should return null when .git does not exist in any parent directory', () => {
      vi.mocked(fs.existsSync).mockReturnValue(false);

      expect(findGitRoot(path.join('/', 'path', 'to', 'notrepo'))).toBeNull();
    });

    it('should return null when a filesystem error occurs', () => {
      vi.mocked(fs.existsSync).mockImplementation(() => {
        throw new Error('EACCES: permission denied');
      });

      expect(findGitRoot('/restricted/dir')).toBeNull();
    });
  });
});
