require('./playwright-coverage');
const { test, expect } = require('@playwright/test');
const fs = require('fs/promises');
const path = require('path');

const BASE_URL = 'http://localhost:5050';
const RESOURCES_FILE = path.resolve('utils/resources.json');

// Reset resources before each test
test.beforeEach(async () => {
  const initialData = [
    {
      id: 'kb-chromium',
      name: 'Keyboard-chromium',
      location: 'Room 101',
      description: 'Wireless keyboard',
      owner: 'admin@example.com'
    },
    {
      id: 'mn-chromium',
      name: 'Monitor-chromium',
      location: 'Room 101',
      description: 'HP Monitor',
      owner: 'admin@example.com'
    },
    {
      id: 'lt-chromium',
      name: 'Laptop-chromium',
      location: 'Room 101',
      description: 'Dell Laptop',
      owner: 'admin@example.com'
    }
  ];

  await fs.writeFile(
    RESOURCES_FILE,
    JSON.stringify(initialData, null, 2),
    'utf-8'
  );

  console.log('resources.json initialized');
});

test.describe('Resource Mgmt CRUD Frontend Tests', () => {

  // CREATE RESOURCE
  test('Create Resource', async ({ page }) => {
    await page.goto(BASE_URL);

    const resourceName = 'Projector-chromium';

    // Open Add Resource modal
    await page.locator('button[data-target="#resourceModal"]').click();

    // Fill in resource details
    await page.locator('#name').fill(resourceName);
    await page.locator('#location').fill('Room 101');
    await page.locator('#description').fill('HD Projector');
    await page.locator('#owner').fill('admin@example.com');

    // Accept confirmation dialog
    page.once('dialog', dialog => dialog.accept());

    // Submit new resource
    await page.locator(
      '#resourceModal button:has-text("Add New Resource")'
    ).click();

    // Wait for modal to close
    await page.locator('#resourceModal').waitFor({
      state: 'hidden',
      timeout: 10000
    });

    // Locate newly created resource
    const row = page.locator('#tableContent tr', {
      hasText: resourceName
    });

    // Verify resource is displayed
    await expect(row).toBeVisible();
  });


  // VIEW RESOURCES
  test('View Resources', async ({ page }) => {
    await page.goto(BASE_URL);

    // Verify resource table is visible
    await expect(page.locator('table')).toBeVisible();

    // Locate existing keyboard resource
    const row = page.locator('#tableContent tr', {
      hasText: 'Keyboard-chromium'
    });

    // Verify keyboard is displayed
    await expect(row).toBeVisible();
  });


  // EDIT RESOURCE
  test('Edit Resource', async ({ page }) => {
    await page.goto(BASE_URL);

    // Locate monitor resource
    const row = page.locator('#tableContent tr', {
      hasText: 'Monitor-chromium'
    });

    // Click Edit button
    await row.locator('button:has-text("Edit")').click();

    const newName = 'Updated Monitor-chromium';

    // Fill in updated resource details
    await page.locator('#editName').fill(newName);
    await page.locator('#editLocation').fill('Room 102');
    await page.locator('#editDescription').fill('HP 32 inch Monitor');

    // Accept confirmation dialog
    page.once('dialog', dialog => dialog.accept());

    // Submit updated resource
    await page.locator('button:has-text("Update Resource")').click();

    // Wait for edit modal to close
    await page.locator('#editResourceModal').waitFor({
      state: 'hidden',
      timeout: 10000
    });

    // Locate updated resource
    const updatedRow = page.locator('#tableContent tr', {
      hasText: newName
    });

    // Verify updated resource is displayed
    await expect(updatedRow).toBeVisible();

    // Verify updated resource details
    await expect(updatedRow.locator('td').nth(1)).toHaveText(newName);
    await expect(updatedRow.locator('td').nth(2)).toHaveText('Room 102');
    await expect(updatedRow.locator('td').nth(3)).toHaveText(
      'HP 32 inch Monitor'
    );
  });


  // DELETE RESOURCE
  test('Delete Resource', async ({ page }) => {
    await page.goto(BASE_URL);

    const resourceName = 'Laptop-chromium';

    // Locate resource to delete
    const row = page.locator('#tableContent tr', {
      hasText: resourceName
    });

    // Verify resource exists
    await expect(row).toHaveCount(1);

    // Accept confirmation dialog
    page.once('dialog', dialog => dialog.accept());

    // Click Delete button
    await row.locator('button:has-text("Delete")').click();

    // Verify resource is removed
    await expect(
      page.locator('#tableContent tr', {
        hasText: resourceName
      })
    ).toHaveCount(0, { timeout: 10000 });
  });

});
