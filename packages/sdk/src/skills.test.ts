/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from 'vitest';
import { skillDir } from './skills.js';

describe('skills', () => {
  describe('skillDir', () => {
    it('returns a SkillReference object with type "dir" and the given path', () => {
      const result = skillDir('/some/path/to/skill');
      expect(result).toEqual({ type: 'dir', path: '/some/path/to/skill' });
    });

    it('handles an empty path correctly', () => {
      const result = skillDir('');
      expect(result).toEqual({ type: 'dir', path: '' });
    });

    it('handles relative paths correctly', () => {
      const result = skillDir('./my-skill');
      expect(result).toEqual({ type: 'dir', path: './my-skill' });
    });
  });
});
