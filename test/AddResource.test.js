
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn()
    }
}));

const fs = require('fs').promises;
const { addResource } = require('../utils/AddResourceUtil');

describe('Add Resource Tests', () => {
    let req;
    let res;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            body: {
                name: 'Keyboard',
                location: 'Room 101',
                description: 'Wireless keyboard',
                owner: 'admin@example.com'
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    test('should add a new resource successfully', async () => {
        fs.readFile.mockResolvedValueOnce('[]');
        fs.writeFile.mockResolvedValueOnce();

        await addResource(req, res);

        expect(res.status).toHaveBeenCalledWith(201);

        const savedResources = JSON.parse(
            fs.writeFile.mock.calls[0][1]
        );

        expect(savedResources).toHaveLength(1);
        expect(savedResources[0].name).toBe('Keyboard');
        expect(savedResources[0].location).toBe('Room 101');
        expect(savedResources[0].description).toBe('Wireless keyboard');
        expect(savedResources[0].owner).toBe('admin@example.com');
        expect(savedResources[0].id).toBeDefined();
    });

    test('should use template when resources file does not exist', async () => {
        const error = new Error('File not found');
        error.code = 'ENOENT';

        fs.readFile
            .mockRejectedValueOnce(error)
            .mockResolvedValueOnce('[]');

        fs.writeFile.mockResolvedValueOnce();

        await addResource(req, res);

        expect(fs.readFile).toHaveBeenCalledTimes(2);
        expect(res.status).toHaveBeenCalledWith(201);
    });

    test('should return error when adding resource fails', async () => {
        const error = new Error('Read failed');

        fs.readFile.mockRejectedValueOnce(error);

        const consoleSpy = jest.spyOn(console, 'error')
            .mockImplementation(() => {});

        await addResource(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Read failed'
        });

        consoleSpy.mockRestore();
    });
});
