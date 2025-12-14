/**
 * Database Indexing Strategy for MongoDB
 * Add these indexes to improve query performance significantly
 * 
 * Run this in MongoDB shell or Compass to create indexes
 */

// Members Collection - Optimize member queries
db.members.createIndex({ email: 1 }, { unique: true });
db.members.createIndex({ fullName: 1 });
db.members.createIndex({ membershipPlan: 1 });
db.members.createIndex({ expiryDate: 1 });
db.members.createIndex({ active: 1 });
db.members.createIndex({ createdAt: -1 }); // For pagination/sorting

// Text index for full-text search
db.members.createIndex({ 
  fullName: "text", 
  email: "text" 
});

// Compound indexes for common filter+sort combinations
db.members.createIndex({ 
  active: 1, 
  expiryDate: 1,
  createdAt: -1 
});

// Users Collection
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });

// Classes Collection
db.classes.createIndex({ trainer: 1 });
db.classes.createIndex({ schedule: 1 });
db.classes.createIndex({ createdAt: -1 });

// Trainers Collection
db.trainers.createIndex({ email: 1 }, { unique: true });
db.trainers.createIndex({ specialization: 1 });
db.trainers.createIndex({ available: 1 });

// Payments Collection - Important for financial queries
db.payments.createIndex({ memberId: 1 });
db.payments.createIndex({ paymentDate: -1 });
db.payments.createIndex({ status: 1 });
db.payments.createIndex({ amount: 1 });

// Compound indexes for common queries
db.payments.createIndex({
  memberId: 1,
  paymentDate: -1
});

// Tokens Collection - For session/token management
db.tokens.createIndex({ token: 1 }, { unique: true });
db.tokens.createIndex({ userId: 1 });
db.tokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

/**
 * To check existing indexes:
 * db.members.getIndexes()
 * 
 * To drop an index:
 * db.members.dropIndex("indexName")
 * 
 * To rebuild indexes after bulk operations:
 * db.collection.reIndex()
 */
