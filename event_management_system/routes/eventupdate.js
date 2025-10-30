
const mongoose = require('mongoose');

const EventUpdateLogSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile' },
  timestampUtc: { type: Date, default: Date.now },
  changes: [{
    field: String,
    from: mongoose.Schema.Types.Mixed,
    to: mongoose.Schema.Types.Mixed
  }]
});

module.exports = mongoose.model('EventUpdateLog', EventUpdateLogSchema);
