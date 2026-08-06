import { safeDeleteFile } from '../utils.js';
import file from '@system.file';

jest.mock('@system.file', () => ({
    remove: jest.fn()
}));

jest.useFakeTimers();
jest.spyOn(console, 'log').mockImplementation(() => {});
jest.spyOn(console, 'error').mockImplementation(() => {});

describe('safeDeleteFile', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('should catch error when file.remove throws', async () => {
        const testUri = 'internal://files/test.pkg';
        const expectedError = new Error('Simulated remove failure');

        file.remove.mockImplementation(() => {
            throw expectedError;
        });

        const promise = safeDeleteFile(testUri);

        // Fast-forward initial 50ms delay
        jest.advanceTimersByTime(50);

        // Fast-forward 800ms hardware barrier delay
        jest.advanceTimersByTime(800);

        await promise;

        expect(file.remove).toHaveBeenCalledWith({ uri: testUri });
        expect(console.error).toHaveBeenCalledWith(expect.stringContaining('Simulated remove failure'));
    });

    it('should call file.remove and resolve successfully', async () => {
        const testUri = 'internal://files/test.pkg';

        const promise = safeDeleteFile(testUri);

        // Fast-forward initial 50ms delay
        jest.advanceTimersByTime(50);

        // Fast-forward 800ms hardware barrier delay
        jest.advanceTimersByTime(800);

        await promise;

        expect(file.remove).toHaveBeenCalledWith({ uri: testUri });
        expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Core API: file.remove executed'));
    });
});
