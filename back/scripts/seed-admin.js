require('dotenv').config();
const { seedAdminUsers } = require('../lib/seedAdmin');

seedAdminUsers()
    .then((result) => {
        console.log(result.seeded ? 'Admin user created.' : 'Admin user already exists.', result.username);
        process.exit(0);
    })
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exit(1);
    });