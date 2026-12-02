
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn()
    }
}));

const fs = require('fs').promises;
const { editResource } = require('../utils/EditResourceUtil');

describe('Edit Resource Tests', () => {
    let req;
    let res;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            params: {
                id: 'kb-chromium'
            },
            body: {
                name: 'Updated Keyboard',
                location: 'Room 202',
                description: 'Updated description',
                owner: 'new@example.com'
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    test('should update an existing resource successfully', async () => {
        const resources = [
            {
                id: 'kb-chromium',
                name: 'Keyboard',
                location: 'Room 101',
                description: 'Wireless keyboard',
                owner: 'admin@example.com'
            }
        ];

        fs.readFile.mockResolvedValueOnce(
            JSON.stringify(resources)
        );

        fs.writeFile.mockResolvedValueOnce();

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Resource updated successfully!',
                resource: expect.objectContaining({
                    id: 'kb-chromium',
                    name: 'Updated Keyboard',
                    location: 'Room 202'
                })
            })
        );
    });

    test('should return 404 when resources file does not exist', async () => {
        const error = new Error('File not found');
        error.code = 'ENOENT';

        fs.readFile.mockRejectedValueOnce(error);

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            message: 'No resources found to edit.'
        });
    });

    test('should return 404 when resource is not found', async () => {
        fs.readFile.mockResolvedValueOnce('[]');

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Resource not found.'
        });
    });

    test('should return error when editing resource fails', async () => {
        const error = new Error('Read failed');

        fs.readFile.mockRejectedValueOnce(error);

        const consoleSpy = jest.spyOn(console, 'error')
            .mockImplementation(() => {});

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Read failed'
        });

        consoleSpy.mockRestore();
    });
});
