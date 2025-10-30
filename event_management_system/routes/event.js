// routes/events.js (create route)
const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { validateStartEnd } = require('../utils/time');

router.post('/', async (req, res) => {
  try {
    const { title, description, profiles, eventTimezone, startDate, startTime, endDate, endTime, createdBy } = req.body;

    // Validate start/end with event timezone
    const validation = validateStartEnd(startDate, startTime, endDate, endTime, eventTimezone);
    if (!validation.ok) return res.status(400).json({ error: validation.reason });

    const event = new Event({
      title,
      description,
      profiles,
      eventTimezone,
      startUtc: validation.startUtc,
      endUtc: validation.endUtc,
      createdBy,
      createdAtUtc: new Date(),
      updatedAtUtc: new Date(),
    });

    await event.save();
    res.status(201).json({ event });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

module.exports = router;
