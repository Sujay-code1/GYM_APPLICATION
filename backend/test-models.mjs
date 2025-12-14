// quick script to verify models import without connecting to MongoDB
import User from './models/User.js';
import Token from './models/Token.js';
import Member from './models/Member.js';
import Trainer from './models/Trainer.js';
import ClassModel from './models/Class.js';
import Payment from './models/payment.js';

console.log('Models loaded:');
console.log('User:', !!User);
console.log('Token:', !!Token);
console.log('Member:', !!Member);
console.log('Trainer:', !!Trainer);
console.log('Class:', !!ClassModel);
console.log('Payment:', !!Payment);

process.exit(0);
