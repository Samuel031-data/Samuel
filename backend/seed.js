const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('DB Connected for Seeding');
    await User.deleteMany();
    await User.create([
      { name: 'Pastor John', email: 'pastor@cms.com', password: 'password123', role: 'Pastor' },
      { name: 'Admin Alice', email: 'admin@cms.com', password: 'password123', role: 'Admin Team' },
      { name: 'Leader Bob', email: 'leader@cms.com', password: 'password123', role: 'Ward Leader', ward: 'North Ward' },
    ]);
    console.log('Data Seeded');
    process.exit();
  })
  .catch(err => console.log(err));