import 'dotenv/config'
import mongoose from 'mongoose'
import Event from './models/Event.js'

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus-events'

const baseDate = new Date()
baseDate.setHours(12, 0, 0, 0)

const makeDate = (days) => {
  const date = new Date(baseDate)
  date.setDate(date.getDate() + days)
  return date
}

const seedEvents = [
  { title: 'Future of AI Forum', description: 'A panel discussion on artificial intelligence, research, ethics, and emerging careers.', category: 'Academic', location: 'Innovation Hall', date: makeDate(3), startTime: '10:00', endTime: '12:00', capacity: 180, organizer: 'Computer Science Society', attendees: ['maya@campus.edu', 'liam@campus.edu'] },
  { title: 'Campus Soccer Cup', description: 'Inter-department teams compete in the annual campus soccer tournament.', category: 'Sports', location: 'Central Stadium', date: makeDate(7), startTime: '14:00', endTime: '17:30', capacity: 300, organizer: 'Athletics Department', attendees: ['ethan@campus.edu'] },
  { title: 'Photography Walk', description: 'Explore campus architecture and practice visual storytelling with local photographers.', category: 'Culture', location: 'Arts Courtyard', date: makeDate(10), startTime: '09:30', endTime: '12:30', capacity: 40, organizer: 'Photo Collective', attendees: [] },
  { title: 'Build Your First Portfolio', description: 'Hands-on workshop covering project selection, case studies, and portfolio presentation.', category: 'Workshop', location: 'Design Lab 2', date: makeDate(14), startTime: '13:00', endTime: '16:00', capacity: 60, organizer: 'Career Center', attendees: ['noah@campus.edu', 'ava@campus.edu', 'mia@campus.edu'] },
  { title: 'Spring Community Dinner', description: 'Meet students, staff, and local partners at an evening of food and campus traditions.', category: 'Social', location: 'Student Commons', date: makeDate(18), startTime: '18:00', endTime: '21:00', capacity: 220, organizer: 'Student Union', attendees: [] },
  { title: 'Research Methods Lab', description: 'Practical introduction to study design, data collection, and responsible research practices.', category: 'Academic', location: 'Science Center 104', date: makeDate(-5), startTime: '11:00', endTime: '13:00', capacity: 50, organizer: 'Graduate Studies', attendees: ['student@campus.edu'] }
]

await mongoose.connect(mongoUri)
await Event.deleteMany({})
await Event.insertMany(seedEvents)
console.log(`Seeded ${seedEvents.length} campus events`)
await mongoose.disconnect()
