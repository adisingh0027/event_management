
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');

dayjs.extend(utc);
dayjs.extend(timezone);

const { Profile, Event } = require('./models');

const app = express();
app.use(bodyParser.json());


mongoose.connect('mongodb://localhost:27017/eventmgmt', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});



app.post('/profiles', async (req, res) => {
  const { name, timezone: tz = 'UTC' } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const profile = new Profile({ name, timezone: tz });
  await profile.save();
  res.json(profile);
});

// list profiles
app.get('/profiles', async (req, res) => {
  const profiles = await Profile.find().lean();
  res.json(profiles);
});

// update profile timezone
app.patch('/profiles/:id/timezone', async (req, res) => {
  const { timezone } = req.body;
  const p = await Profile.findByIdAndUpdate(req.params.id, { timezone }, { new: true });
  res.json(p);
});


app.post('/events', async (req, res) => {
  try {
    const {
      title,
      description,
      profiles: profileIds = [],
      eventTimezone,
      startLocal, // ISO string interpreted in eventTimezone
      endLocal,   // ISO string interpreted in eventTimezone
      createdBy // optional name/id who creates the event
    } = req.body;

    if (!title || !eventTimezone || !startLocal || !endLocal) {
      return res.status(400).json({ error: 'missing fields' });
    }

    // Parse local times into UTC using dayjs.tz
    const startUtc = dayjs.tz(startLocal, eventTimezone).utc().toDate();
    const endUtc = dayjs.tz(endLocal, eventTimezone).utc().toDate();

    if (endUtc <= startUtc) {
      return res.status(400).json({ error: 'End must be after start for selected timezone' });
    }

    const ev = new Event({
      title,
      description,
      profiles: profileIds,
      eventTimezone,
      startUtc,
      endUtc,
      createdAtUtc: new Date(),
      updatedAtUtc: new Date(),
      logs: [{
        changedBy: createdBy || 'system',
        changedAtUtc: new Date(),
        changes: [{ field: 'created', oldValue: null, newValue: { title, description } }]
      }]
    });

    await ev.save();
    res.json(ev);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// get events for a profile (returns UTC timestamps + eventTimezone)
app.get('/profiles/:id/events', async (req, res) => {
  const profileId = req.params.id;
  const events = await Event.find({ profiles: profileId }).lean();
  res.json(events);
});

// update event
app.patch('/events/:id', async (req, res) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ error: 'not found' });

    const allowed = ['title','description','profiles','eventTimezone','startLocal','endLocal'];
    const patch = req.body;
    const changes = [];

    // If timezone is updated or times provided, handle carefully
    if (patch.eventTimezone && patch.eventTimezone !== ev.eventTimezone) {
      changes.push({ field: 'eventTimezone', oldValue: ev.eventTimezone, newValue: patch.eventTimezone });
      ev.eventTimezone = patch.eventTimezone;
    }

    if (patch.startLocal) {
      const newStartUtc = dayjs.tz(patch.startLocal, ev.eventTimezone).utc().toDate();
      changes.push({ field: 'startUtc', oldValue: ev.startUtc, newValue: newStartUtc });
      ev.startUtc = newStartUtc;
    }

    if (patch.endLocal) {
      const newEndUtc = dayjs.tz(patch.endLocal, ev.eventTimezone).utc().toDate();
      changes.push({ field: 'endUtc', oldValue: ev.endUtc, newValue: newEndUtc });
      ev.endUtc = newEndUtc;
    }

    if (patch.title && patch.title !== ev.title) {
      changes.push({ field: 'title', oldValue: ev.title, newValue: patch.title });
      ev.title = patch.title;
    }
    if (patch.description && patch.description !== ev.description) {
      changes.push({ field: 'description', oldValue: ev.description, newValue: patch.description });
      ev.description = patch.description;
    }
    if (patch.profiles) {
      changes.push({ field: 'profiles', oldValue: ev.profiles, newValue: patch.profiles });
      ev.profiles = patch.profiles;
    }

   
    if (ev.endUtc <= ev.startUtc) return res.status(400).json({ error: 'end must be after start' });

    ev.updatedAtUtc = new Date();
    ev.logs.push({
      changedBy: patch.updatedBy || 'unknown',
      changedAtUtc: new Date(),
      changes
    });

    await ev.save();
    res.json(ev);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// fetch single event
app.get('/events/:id', async (req, res) => {
  const ev = await Event.findById(req.params.id).lean();
  if (!ev) return res.status(404).json({ error: 'not found' });
  res.json(ev);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server running', PORT));
