const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/database');

let mongoServer;

before(async function () {
  this.timeout(20000);
  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await connectDB(uri);
  } catch (error) {
    await connectDB('mongodb://127.0.0.1:27017/notes_app_test');
  }
});

after(async function () {
  this.timeout(10000);
  await disconnectDB();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

afterEach(async function () {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});
