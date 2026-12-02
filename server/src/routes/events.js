import express from 'express'
import mongoose from 'mongoose'
import Event from '../models/Event.js'

const router = express.Router()

router.get('/', async (req, res, next) => {
  try {
    const { search = '', category = '', status = '' } = req.query
    const query = {}
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ]
    }
    if (category) query.category = category
    if (status === 'upcoming') query.date = { $gte: new Date() }
    if (status === 'past') query.date = { $lt: new Date() }

    const events = await Event.find(query).sort({ date: 1, startTime: 1 })
    res.json(events)
  } catch (error) {
    next(error)
  }
})

router.get('/stats', async (_req, res, next) => {
  try {
    const now = new Date()
    const [totalEvents, upcomingEvents, events, categories] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ date: { $gte: now } }),
      Event.find({}, { capacity: 1, attendees: 1 }),
      Event.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
    ])
    const totalRegistrations = events.reduce((sum, event) => sum + event.attendees.length, 0)
    const availableSeats = events.reduce((sum, event) => sum + Math.max(event.capacity - event.attendees.length, 0), 0)
    res.json({ totalEvents, upcomingEvents, totalRegistrations, availableSeats, categories })
  } catch (error) {
    next(error)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Event not found' })
    const event = await Event.findById(req.params.id)
    if (!event) return res.status(404).json({ message: 'Event not found' })
    res.json(event)
  } catch (error) {
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    if (req.body.endTime && req.body.startTime && req.body.endTime <= req.body.startTime) {
      return res.status(400).json({ message: 'End time must be after start time' })
    }
    const event = await Event.create(req.body)
    res.status(201).json(event)
  } catch (error) {
    next(error)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Event not found' })
    if (req.body.endTime && req.body.startTime && req.body.endTime <= req.body.startTime) {
      return res.status(400).json({ message: 'End time must be after start time' })
    }
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!event) return res.status(404).json({ message: 'Event not found' })
    res.json(event)
  } catch (error) {
    next(error)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Event not found' })
    const event = await Event.findByIdAndDelete(req.params.id)
    if (!event) return res.status(404).json({ message: 'Event not found' })
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

router.post('/:id/register', async (req, res, next) => {
  try {
    const { studentName, studentEmail } = req.body
    if (!studentName?.trim() || !studentEmail?.trim()) {
      return res.status(400).json({ message: 'Student name and email are required' })
    }
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Event not found' })

    const event = await Event.findById(req.params.id)
    if (!event) return res.status(404).json({ message: 'Event not found' })
    if (event.attendees.includes(studentEmail.trim().toLowerCase())) {
      return res.status(409).json({ message: 'This email is already registered for the event' })
    }
    if (event.attendees.length >= event.capacity) {
      return res.status(409).json({ message: 'This event is already full' })
    }

    event.attendees.push(studentEmail.trim().toLowerCase())
    await event.save()
    res.status(201).json(event)
  } catch (error) {
    next(error)
  }
})

router.delete('/:id/register', async (req, res, next) => {
  try {
    const { studentEmail } = req.body
    if (!studentEmail) return res.status(400).json({ message: 'Student email is required' })
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Event not found' })

    const event = await Event.findById(req.params.id)
    if (!event) return res.status(404).json({ message: 'Event not found' })
    event.attendees = event.attendees.filter((email) => email !== studentEmail.trim().toLowerCase())
    await event.save()
    res.json(event)
  } catch (error) {
    next(error)
  }
})

export default router
