import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    category: { type: String, required: true, enum: ['Academic', 'Sports', 'Culture', 'Social', 'Workshop'] },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    date: { type: Date, required: true },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    capacity: { type: Number, required: true, min: 1, max: 10000 },
    organizer: { type: String, required: true, trim: true, maxlength: 100 },
    imageUrl: { type: String, trim: true, default: '' },
    attendees: [{ type: String, trim: true }]
  },
  { timestamps: true }
)

export default mongoose.model('Event', eventSchema)
