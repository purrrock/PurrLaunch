import { describe, it, expect, vi } from 'vitest';
import { safeReadText } from '../src/utils.js';
import file from '@system.file';

vi.mock('@system.file', () => {
    return {
        default: {
            readText: vi.fn(),
            remove: vi.fn()
        }
    };
}, { virtual: true });

describe('utils.js', () => {
    describe('safeReadText', () => {
        it('should resolve with "Read Error: <code>" when file.readText fail callback is triggered', async () => {
            file.readText.mockImplementationOnce((options) => {
                options.fail(null, 404);
            });

            const result = await safeReadText('internal://app/test.txt');

            expect(result).toBe('Read Error: 404');
            expect(file.readText).toHaveBeenCalledWith(
                expect.objectContaining({
                    uri: 'internal://app/test.txt'
                })
            );
        });
    });
});
