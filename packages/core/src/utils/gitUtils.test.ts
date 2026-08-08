/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as os from 'node:os';

import { isGitRepository } from './gitUtils.js';

describe('gitUtils', () => {
  describe('isGitRepository', () => {
    let tempDir: string;

    beforeEach(async () => {
      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'git-utils-test-'));
    });

    afterEach(async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    it('should return true if .git directory exists in the directory', async () => {
      const gitDir = path.join(tempDir, '.git');
      await fs.mkdir(gitDir);
      expect(isGitRepository(tempDir)).toBe(true);
    });

    it('should return true if .git exists in a parent directory', async () => {
      const gitDir = path.join(tempDir, '.git');
      await fs.mkdir(gitDir);

      const subDir = path.join(tempDir, 'sub', 'dir');
      await fs.mkdir(subDir, { recursive: true });

      expect(isGitRepository(subDir)).toBe(true);
    });

    it('should return true if .git is a file (git worktree)', async () => {
      const gitFile = path.join(tempDir, '.git');
      await fs.writeFile(gitFile, 'gitdir: /some/path/.git');

      expect(isGitRepository(tempDir)).toBe(true);
    });

    it('should return false if .git does not exist in any parent directory', async () => {
      const subDir = path.join(tempDir, 'sub', 'dir');
      await fs.mkdir(subDir, { recursive: true });

      expect(isGitRepository(subDir)).toBe(false);
    });

    it('should return false if the directory does not exist', () => {
      const nonExistentDir = path.join(tempDir, 'does-not-exist');
      expect(isGitRepository(nonExistentDir)).toBe(false);
    });
  });
});
