import path from 'path';
import { getOrganizerRoot, resolveSafePath, toRelativePath } from './pathUtils';

describe('pathUtils', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('getOrganizerRoot', () => {
    it('should return ORGANIZER_ROOT if set', () => {
      const mockRoot = '/tmp/organizer';
      process.env.ORGANIZER_ROOT = mockRoot;
      expect(getOrganizerRoot()).toBe(path.resolve(mockRoot));
    });

    it('should return current working directory if ORGANIZER_ROOT is not set', () => {
      delete process.env.ORGANIZER_ROOT;
      expect(getOrganizerRoot()).toBe(path.resolve(process.cwd()));
    });
  });

  describe('resolveSafePath', () => {
    const mockRoot = path.resolve('/tmp/organizer');

    beforeEach(() => {
      process.env.ORGANIZER_ROOT = mockRoot;
    });

    it('should resolve a valid subpath', () => {
      const input = 'documents/file.txt';
      const result = resolveSafePath(input);
      expect(result.root).toBe(mockRoot);
      expect(result.resolved).toBe(path.join(mockRoot, input));
    });

    it('should resolve to root if input is empty', () => {
      const result = resolveSafePath('');
      expect(result.resolved).toBe(mockRoot);
    });

    it('should throw error if path is outside root (directory traversal)', () => {
      const input = '../../etc/passwd';
      expect(() => resolveSafePath(input)).toThrow('Path is outside of organizer root');
    });

    it('should throw error if an absolute path outside root is provided', () => {
      const input = '/etc/passwd';
      expect(() => resolveSafePath(input)).toThrow('Path is outside of organizer root');
    });

    it('should handle paths with redundant segments', () => {
      const input = 'documents/../documents/./file.txt';
      const result = resolveSafePath(input);
      expect(result.resolved).toBe(path.join(mockRoot, 'documents/file.txt'));
    });
  });

  describe('toRelativePath', () => {
    const mockRoot = path.resolve('/tmp/organizer');

    beforeEach(() => {
      process.env.ORGANIZER_ROOT = mockRoot;
    });

    it('should return relative path from root', () => {
      const absolute = path.join(mockRoot, 'music/song.mp3');
      expect(toRelativePath(absolute)).toBe('music/song.mp3');
    });

    it('should handle files in the root', () => {
      const absolute = path.join(mockRoot, 'file.txt');
      expect(toRelativePath(absolute)).toBe('file.txt');
    });
  });
});
