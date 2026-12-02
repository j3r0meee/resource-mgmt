
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn()
    }
}));

const fs = require('fs').promises;
const { deleteResource } = require('../utils/DeleteResourceUtil');

describe('Delete Resource Tests', () => {
    let req;
    let res;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            params: {
                id: 'kb-chromium'
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    test('should delete an existing resource successfully', async () => {
        const resources = [
            {
                id: 'kb-chromium',
                name: 'Keyboard',
                location: 'Room 101',
                description: 'Wireless keyboard',
                owner: 'admin@example.com'
            },
            {
                id: 'mn-chromium',
                name: 'Monitor',
                location: 'Room 101',
                description: 'HP Monitor',
                owner: 'admin@example.com'
            }
        ];

        fs.readFile.mockResolvedValueOnce(
            JSON.stringify(resources)
        );

        fs.writeFile.mockResolvedValueOnce();

        await deleteResource(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Resource deleted successfully!'
        });

        const savedResources = JSON.parse(
            fs.writeFile.mock.calls[0][1]
        );

        expect(savedResources).toHaveLength(1);
        expect(savedResources[0].id).toBe('mn-chromium');
    });

    test('should return 404 when resources file does not exist', async () => {
        const error = new Error('File not found');
        error.code = 'ENOENT';

        fs.readFile.mockRejectedValueOnce(error);

        await deleteResource(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            message: 'No resources found to delete.'
        });
    });

    test('should return 404 when resource is not found', async () => {
        fs.readFile.mockResolvedValueOnce('[]');

        await deleteResource(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Resource not found.'
        });
    });

    test('should return error when deleting resource fails', async () => {
        const error = new Error('Read failed');

        fs.readFile.mockRejectedValueOnce(error);

        const consoleSpy = jest.spyOn(console, 'error')
            .mockImplementation(() => {});

        await deleteResource(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Read failed'
        });

        consoleSpy.mockRestore();
    });
});
