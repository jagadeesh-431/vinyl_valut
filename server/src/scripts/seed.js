const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Record = require('../models/Record');

dotenv.config({ path: require('path').join(__dirname, '../../.env') });

const demoUsers = [
  {
    name: 'Jagadeesh',
    email: 'jagadeesh.demo@vinylvault.local',
    password: 'secret123',
  },
  {
    name: 'Suji',
    email: 'suji.demo@vinylvault.local',
    password: 'secret123',
  },
];

const artistPool = [
  'Miles Davis',
  'Fleetwood Mac',
  'Daft Punk',
  'John Coltrane',
  'Amy Winehouse',
  'The Beatles',
  'Pink Floyd',
  'Nina Simone',
  'Radiohead',
  'Stevie Wonder',
];

const titlePool = [
  'Blue Horizon',
  'Midnight Lines',
  'Golden Echoes',
  'Analog Dreams',
  'Velvet Signal',
  'Electric Skyline',
  'Lost Frequency',
  'Neon Grooves',
  'Rust and Rhythm',
  'Orbiting Notes',
];

const genrePool = ['Jazz', 'Rock', 'Electronic', 'Soul', 'Funk', 'Pop', 'Hip-Hop', 'Blues'];
const conditionPool = ['Mint', 'Good', 'Fair', 'Poor'];

const coverPool = [
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1461784121038-f088ca1e7714?auto=format&fit=crop&w=900&q=80',
];

const buildRecords = (count, offset = 0) => {
  return Array.from({ length: count }).map((_, index) => {
    const n = index + offset;
    const artist = artistPool[n % artistPool.length];
    const baseTitle = titlePool[n % titlePool.length];
    const genre = genrePool[n % genrePool.length];
    const condition = conditionPool[n % conditionPool.length];

    return {
      title: `${baseTitle} Vol. ${index + 1}`,
      artist,
      year: 1950 + ((n * 3) % 74),
      genre,
      condition,
      price: Number((14 + ((n * 2.35) % 48)).toFixed(2)),
      coverImage: coverPool[n % coverPool.length],
      notes:
        condition === 'Mint'
          ? 'Collector-grade copy with clean sleeve.'
          : condition === 'Good'
            ? 'Light signs of use, plays well.'
            : condition === 'Fair'
              ? 'Audible surface noise on quieter sections.'
              : 'Heavy wear, good for display or replacement copy.',
    };
  });
};

const recordsByUser = {
  'jagadeesh.demo@vinylvault.local': buildRecords(25, 0),
  'suji.demo@vinylvault.local': buildRecords(25, 25),
};

const seed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI missing in server/.env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    const demoEmails = demoUsers.map((user) => user.email);
    await User.deleteMany({ email: { $in: demoEmails } });

    const upsertedUsers = [];
    for (const userData of demoUsers) {
      const user = new User(userData);
      await user.save();
      upsertedUsers.push(user);
    }

    const userIds = upsertedUsers.map((user) => user._id);
    await Record.deleteMany({ userId: { $in: userIds } });

    const records = upsertedUsers.flatMap((user) => {
      const items = recordsByUser[user.email] || [];
      return items.map((item) => ({ ...item, userId: user._id }));
    });

    await Record.insertMany(records);

    console.log('Seed complete');
    console.log(`Users seeded: ${upsertedUsers.length}`);
    console.log(`Records seeded: ${records.length}`);
    console.log('Demo login emails:');
    upsertedUsers.forEach((user) => console.log(`- ${user.email}`));
    console.log('Demo password for both users: secret123');
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
