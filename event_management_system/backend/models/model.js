const mongoose = require('mongoose');

const EventLogSchema = new mongoose.Schema({
  changedBy: { type: String }, // e.g. profile name or admin id
  changedAtUtc: { type: Date, default: Date.now }, // stored in UTC
  changes: [{
    field: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
  }]
});

const ProfileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  timezone: { type: String, default: 'UTC' }, // IANA timezone string
});

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  profiles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Profile' }], // assigned users
  eventTimezone: { type: String, required: true }, // timezone set for the event (IANA)
  startUtc: { type: Date, required: true }, // store as UTC
  endUtc: { type: Date, required: true },   // store as UTC
  createdAtUtc: { type: Date, default: Date.now },
  updatedAtUtc: { type: Date, default: Date.now },
  logs: [EventLogSchema],
});

ProfileSchema.set('toJSON', { virtuals: true });
EventSchema.set('toJSON', { virtuals: true });

const Profile = mongoose.model('Profile', ProfileSchema);
const Event = mongoose.model('Event', EventSchema);

module.exports = { Profile, Event };



