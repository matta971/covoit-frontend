import path from 'path';

const E2E_DIR = path.join(__dirname, '..');

export const AUTH_PATHS = {
    driver:    path.join(E2E_DIR, '.auth', 'driver.json'),
    passenger: path.join(E2E_DIR, '.auth', 'passenger.json'),
};