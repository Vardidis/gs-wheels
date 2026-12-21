require('dotenv').config();
const bcrypt = require('bcryptjs');
const { mongooseConnect } = require('../lib/mongoose');
const AdminUser = require('../models/AdminUser');

const USERNAME = (
    process.env.PANEL_SEED_ADMIN_USERNAME || 'admin'
)
    .trim()
    .toLowerCase();
const PASSWORD = process.env.PANEL_SEED_ADMIN_PASSWORD || 'admin1234';

async function resetAdmin() {
    await mongooseConnect();
    const deleted = await AdminUser.deleteMany({ username: USERNAME });
    console.log(`Removed ${deleted.deletedCount} user(s) named "${USERNAME}"`);

    const passwordHash = await bcrypt.hash(PASSWORD, 12);
    await AdminUser.create({ username: USERNAME, passwordHash });
    console.log(`Created panel admin "${USERNAME}" with new password hash.`);
}

resetAdmin()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('Reset failed:', error);
        process.exit(1);
    });