import { test as base } from '@playwright/test';
import { loadAllData } from '../utils/data-loader';

export const test = base.extend({
    initDb: async ({ request }, use) => {
        // reset first
        await request.post('http://localhost:8080/test/reset');

        // load all tables
        await loadAllData(request);

        await use();
    },
});

export const expect = test.expect;