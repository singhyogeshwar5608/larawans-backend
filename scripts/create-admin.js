const bcrypt = require('bcryptjs');
const { runAsync, getAsync } = require('../config/database');

async function createAdminUser() {
  try {
    console.log('🔧 Creating/Updating admin user...');

    // Check if admin user exists
    const existingUser = await getAsync(
      'SELECT * FROM users WHERE email = ?',
      ['admin@larawans.com']
    );

    // Hash the password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    if (existingUser) {
      // Update existing user
      await runAsync(
        'UPDATE users SET password = ?, username = ?, role = ? WHERE email = ?',
        [hashedPassword, 'admin', 'admin', 'admin@larawans.com']
      );
      console.log('✅ Admin user updated successfully!');
    } else {
      // Create new user
      await runAsync(
        'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
        ['admin', 'admin@larawans.com', hashedPassword, 'admin']
      );
      console.log('✅ Admin user created successfully!');
    }

    console.log('\n📋 Admin Credentials:');
    console.log('   Email: admin@larawans.com');
    console.log('   Password: admin123');
    console.log('\n🎯 You can now login to the admin panel!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
