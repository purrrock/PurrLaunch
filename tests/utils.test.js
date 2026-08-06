import { log, err, safeDeleteFile, safeReadText, DEBUG_MODE } from '../src/utils.js';
import file from '@system.file';

describe('utils.js', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => {});
        jest.spyOn(console, 'error').mockImplementation(() => {});
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.restoreAllMocks();
        jest.useRealTimers();
    });

    describe('log and err functions', () => {
        it('should call console.log when DEBUG_MODE is true', () => {
            log('TEST', 'test message');
            if (DEBUG_MODE) {
                expect(console.log).toHaveBeenCalledWith('[DEBUG TEST] test message');
            } else {
                expect(console.log).not.toHaveBeenCalled();
            }
        });

        it('should call console.error', () => {
            err('TEST', 'error message');
            expect(console.error).toHaveBeenCalledWith('[ERROR TEST] error message');
        });
    });

    describe('safeDeleteFile', () => {
        it('should call file.remove with primitive string', async () => {
            const promise = safeDeleteFile(123);

            jest.runAllTimers();

            await promise;

            expect(file.remove).toHaveBeenCalledWith({ uri: '123' });
        });

        it('should catch errors from file.remove', async () => {
            file.remove.mockImplementationOnce(() => {
                throw new Error('mock error');
            });

            const promise = safeDeleteFile('test.uri');

            jest.runAllTimers();

            await promise;

            expect(file.remove).toHaveBeenCalledWith({ uri: 'test.uri' });
            expect(console.error).toHaveBeenCalledWith(expect.stringContaining('[ERROR UTILS] Core API throw: Error: mock error'));
        });
    });

    describe('safeReadText', () => {
        it('should resolve with text if success callback provides data.text', async () => {
            file.readText.mockImplementationOnce(({ success }) => {
                success({ text: 'mock text content' });
            });

            const result = await safeReadText('test.uri');

            expect(file.readText).toHaveBeenCalledWith(expect.objectContaining({ uri: 'test.uri' }));
            expect(result).toBe('mock text content');
        });

        it('should resolve with string if success callback provides string', async () => {
            file.readText.mockImplementationOnce(({ success }) => {
                success('mock string content');
            });

            const result = await safeReadText('test.uri');

            expect(result).toBe('mock string content');
        });

        it('should resolve with JSON string if success callback provides object without text', async () => {
            file.readText.mockImplementationOnce(({ success }) => {
                success({ other: 'data' });
            });

            const result = await safeReadText('test.uri');

            expect(result).toBe('{"other":"data"}');
        });

        it('should resolve with error message if fail callback is called', async () => {
            file.readText.mockImplementationOnce(({ fail }) => {
                fail(null, 404);
            });

            const result = await safeReadText('test.uri');

            expect(result).toBe('Read Error: 404');
        });

        it('should resolve with API error if file.readText throws', async () => {
            file.readText.mockImplementationOnce(() => {
                throw new Error('API crash');
            });

            const result = await safeReadText('test.uri');

            expect(result).toBe('API Error: Error: API crash');
        });
    });
});
