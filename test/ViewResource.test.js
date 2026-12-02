
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn()
    }
}));

const fs = require('fs').promises;
const { viewResources } = require('../utils/ViewResourceUtil');

describe('View Resource Tests', () => {
    let req;
    let res;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {};

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    test('should return all resources successfully', async () => {
        const resources = [
            {
                id: 'kb-chromium',
                name: 'Keyboard-chromium',
                location: 'Room 101',
                description: 'Wireless keyboard',
                owner: 'admin@example.com'
            }
        ];

        fs.readFile.mockResolvedValueOnce(
            JSON.stringify(resources)
        );

        await viewResources(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(resources);
    });

    test('should return empty array when resources file does not exist', async () => {
        const error = new Error('File not found');
        error.code = 'ENOENT';

        fs.readFile.mockRejectedValueOnce(error);

        await viewResources(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith([]);
    });

    test('should return error when viewing resources fails', async () => {
        const error = new Error('Read failed');

        fs.readFile.mockRejectedValueOnce(error);

        await viewResources(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Read failed'
        });
    });
});
