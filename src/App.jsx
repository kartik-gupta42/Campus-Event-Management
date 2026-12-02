import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays, CalendarPlus, ChevronRight,
  Clock3, MapPin, Menu, Pencil, Search, Trash2,
  TicketCheck, Users, X
} from 'lucide-react'
import './App.css'

const emptyForm = {
  title: '', description: '', category: 'Academic', location: '', date: '',
  startTime: '09:00', endTime: '10:00', capacity: 50, organizer: '', imageUrl: ''
}

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  })
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Request failed')
  return data
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date))
}

function formatTime(time) {
  const [hour, minute] = time.split(':').map(Number)
  return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 1, hour, minute))
}

function App() {
  const [view, setView] = useState('home')
  const [events, setEvents] = useState([])
  const [stats, setStats] = useState({ totalEvents: 0, upcomingEvents: 0, totalRegistrations: 0, availableSeats: 0 })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [eventModal, setEventModal] = useState(null)
  const [registerModal, setRegisterModal] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category !== 'All') params.set('category', category)
      if (status !== 'All') params.set('status', status.toLowerCase())
      const [eventData, statsData] = await Promise.all([
        api(`/events${params.toString() ? `?${params}` : ''}`),
        api('/events/stats')
      ])
      setEvents(eventData)
      setStats(statsData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search, category, status])

  useEffect(() => {
    const timeout = setTimeout(loadEvents, 250)
    return () => clearTimeout(timeout)
  }, [loadEvents])

  const savedEmail = localStorage.getItem('campusStudentEmail') || ''
  const registeredEvents = useMemo(
    () => events.filter((event) => savedEmail && event.attendees.includes(savedEmail)),
    [events, savedEmail]
  )

  const navigate = (nextView) => {
    setView(nextView)
    setMenuOpen(false)
  }

  const openCreate = () => {
    setForm(emptyForm)
    setEventModal('create')
  }

  const openEdit = (event) => {
    setForm({
      ...event,
      date: new Date(event.date).toISOString().slice(0, 10),
      capacity: event.capacity
    })
    setEventModal('edit')
  }

  const saveEvent = async (submitEvent) => {
    submitEvent.preventDefault()
    setError('')
    try {
      const payload = { ...form, capacity: Number(form.capacity) }
      if (eventModal === 'edit') await api(`/events/${form._id}`, { method: 'PUT', body: JSON.stringify(payload) })
      else await api('/events', { method: 'POST', body: JSON.stringify(payload) })
      setEventModal(null)
      setNotice(eventModal === 'edit' ? 'Event updated successfully.' : 'Event created successfully.')
      loadEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  const deleteEvent = async (event) => {
    if (!window.confirm(`Delete "${event.title}"?`)) return
    try {
      await api(`/events/${event._id}`, { method: 'DELETE' })
      setNotice('Event deleted successfully.')
      loadEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  const register = async (submitEvent) => {
    submitEvent.preventDefault()
    const data = new FormData(submitEvent.currentTarget)
    const studentName = data.get('studentName')
    const studentEmail = data.get('studentEmail').toString().trim().toLowerCase()
    try {
      await api(`/events/${registerModal._id}/register`, {
        method: 'POST', body: JSON.stringify({ studentName, studentEmail })
      })
      localStorage.setItem('campusStudentEmail', studentEmail)
      setRegisterModal(null)
      setNotice(`You are registered for ${registerModal.title}.`)
      loadEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  const cancelRegistration = async (event) => {
    const email = localStorage.getItem('campusStudentEmail')
    if (!email) return
    try {
      await api(`/events/${event._id}/register`, { method: 'DELETE', body: JSON.stringify({ studentEmail: email }) })
      setNotice('Registration cancelled.')
      loadEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  const navItems = [
    ['home', 'Home'], ['events', 'Events'], ['dashboard', 'Dashboard']
  ]

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('home')} aria-label="Go to home">
          <span className="brand-mark"><CalendarDays size={20} /></span>
          <span>Campus<span>Events</span></span>
        </button>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {navItems.map(([id, label]) => (
            <button key={id} className={view === id ? 'nav-link active' : 'nav-link'} onClick={() => navigate(id)}>{label}</button>
          ))}
        </nav>
        <button className="primary compact" onClick={openCreate}><CalendarPlus size={17} /> Add Event</button>
      </header>

      {notice && <div className="toast"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16} /></button></div>}
      {error && <div className="error-banner"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss"><X size={16} /></button></div>}

      {view === 'home' && (
        <main>
          <section className="hero-section">
            <div className="hero-copy">
              <p className="eyebrow">Discover campus life</p>
              <h1>Find your next<br /><em>great experience.</em></h1>
              <p className="hero-text">Explore talks, competitions, workshops, and gatherings happening across campus.</p>
              <div className="hero-actions">
                <button className="primary" onClick={() => navigate('events')}>Explore events <ChevronRight size={18} /></button>
                <button className="secondary" onClick={openCreate}><CalendarPlus size={18} /> Add an event</button>
              </div>
              <div className="hero-stats">
                <span><strong>{stats.totalEvents}</strong> Events</span>
                <span><strong>{stats.upcomingEvents}</strong> Upcoming</span>
                <span><strong>{stats.totalRegistrations}</strong> Registrations</span>
              </div>
            </div>
            <div className="hero-visual" aria-label="Featured campus events">
              <div className="feature-card main-feature">
                <div className="feature-date"><strong>18</strong><span>DEC</span></div>
                <div className="feature-info"><span>Featured</span><h2>Winter Innovation Expo</h2><p><MapPin size={14} /> Innovation Hall</p></div>
              </div>
              <div className="feature-card side-feature"><Users size={22} /><strong>300+</strong><span>students joined</span></div>
              <div className="feature-card side-feature green"><TicketCheck size={22} /><strong>Easy</strong><span>registration</span></div>
            </div>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><p className="eyebrow">Happening soon</p><h2>Popular events</h2></div><button className="text-button" onClick={() => navigate('events')}>View all <ChevronRight size={16} /></button></div>
            <EventGrid events={events.slice(0, 3)} onEdit={openEdit} onDelete={deleteEvent} onRegister={setRegisterModal} />
          </section>
        </main>
      )}

      {view === 'events' && (
        <main className="page">
          <div className="page-heading"><div><p className="eyebrow">Campus calendar</p><h1>Explore events</h1></div><button className="primary" onClick={openCreate}><CalendarPlus size={18} /> Create event</button></div>
          <div className="filters">
            <label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events or locations" /></label>
            <select value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{['Academic', 'Sports', 'Culture', 'Social', 'Workshop'].map((item) => <option key={item}>{item}</option>)}</select>
            <select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Upcoming</option><option>Past</option></select>
          </div>
          {loading ? <div className="loading">Loading events...</div> : <EventGrid events={events} onEdit={openEdit} onDelete={deleteEvent} onRegister={setRegisterModal} />}
        </main>
      )}

      {view === 'dashboard' && (
        <main className="page">
          <div className="page-heading"><div><p className="eyebrow">Student overview</p><h1>Dashboard</h1></div><button className="primary" onClick={openCreate}><CalendarPlus size={18} /> New event</button></div>
          <div className="stat-grid">
            <StatCard icon={<CalendarDays />} label="Total events" value={stats.totalEvents} tone="blue" />
            <StatCard icon={<Clock3 />} label="Upcoming" value={stats.upcomingEvents} tone="amber" />
            <StatCard icon={<TicketCheck />} label="Registrations" value={stats.totalRegistrations} tone="green" />
            <StatCard icon={<Users />} label="Available seats" value={stats.availableSeats} tone="coral" />
          </div>
          <section className="dashboard-section">
            <div className="section-heading"><div><p className="eyebrow">Your activity</p><h2>Registered events</h2></div></div>
            {savedEmail ? (
              registeredEvents.length ? <div className="registration-list">{registeredEvents.map((event) => (
                <article className="registration-row" key={event._id}><div><span className="category-tag">{event.category}</span><h3>{event.title}</h3><p>{formatDate(event.date)} · {formatTime(event.startTime)}</p></div><button className="danger-outline" onClick={() => cancelRegistration(event)}>Cancel</button></article>
              ))}</div> : <div className="empty-state"><TicketCheck /><h3>No registrations yet</h3><p>Choose an event and register to see it here.</p><button className="primary" onClick={() => navigate('events')}>Browse events</button></div>
            ) : <div className="empty-state"><TicketCheck /><h3>Register for an event</h3><p>Your registrations will appear here after you sign up for one.</p><button className="primary" onClick={() => navigate('events')}>Browse events</button></div>}
          </section>
          <section className="dashboard-section"><div className="section-heading"><div><p className="eyebrow">Distribution</p><h2>Events by category</h2></div></div><div className="category-list">{stats.categories?.map((item) => <div className="category-row" key={item._id}><span>{item._id}</span><div><i style={{ width: `${Math.max((item.count / stats.totalEvents) * 100, 8)}%` }} /></div><strong>{item.count}</strong></div>)}</div></section>
        </main>
      )}

      {eventModal && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setEventModal(null)}>
          <form className="modal event-form" onSubmit={saveEvent}>
            <div className="modal-heading"><div><p className="eyebrow">Event details</p><h2>{eventModal === 'edit' ? 'Edit event' : 'Create event'}</h2></div><button type="button" onClick={() => setEventModal(null)} aria-label="Close"><X /></button></div>
            <div className="form-grid">
              <label className="full">Event title<input required maxLength="100" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <label className="full">Description<textarea required maxLength="1000" rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{['Academic', 'Sports', 'Culture', 'Social', 'Workshop'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Location<input required maxLength="120" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
              <label>Date<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
              <label>Capacity<input required type="number" min="1" max="10000" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></label>
              <label>Start time<input required type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></label>
              <label>End time<input required type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></label>
              <label className="full">Organizer<input required maxLength="100" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary" onClick={() => setEventModal(null)}>Cancel</button><button className="primary" type="submit">{eventModal === 'edit' ? 'Save changes' : 'Create event'}</button></div>
          </form>
        </div>
      )}

      {registerModal && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setRegisterModal(null)}>
          <form className="modal register-modal" onSubmit={register}>
            <div className="modal-heading"><div><p className="eyebrow">Event registration</p><h2>{registerModal.title}</h2></div><button type="button" onClick={() => setRegisterModal(null)} aria-label="Close"><X /></button></div>
            <div className="registration-summary"><span>{formatDate(registerModal.date)}</span><span>{formatTime(registerModal.startTime)} · {registerModal.location}</span></div>
            <label>Student name<input name="studentName" required placeholder="Your full name" /></label>
            <label>Campus email<input name="studentEmail" required type="email" placeholder="you@campus.edu" defaultValue={localStorage.getItem('campusStudentEmail') || ''} /></label>
            <div className="modal-actions"><button type="button" className="secondary" onClick={() => setRegisterModal(null)}>Cancel</button><button className="primary" type="submit"><TicketCheck size={17} /> Register</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function EventGrid({ events, onEdit, onDelete, onRegister }) {
  if (!events.length) return <div className="empty-state"><CalendarDays /><h3>No events found</h3><p>Try changing your search or filters.</p></div>
  return <div className="event-grid">{events.map((event, index) => <article className="event-card" key={event._id}>
    <div className={`event-cover cover-${index % 4}`}><span className="category-tag">{event.category}</span><div className="event-date"><strong>{new Date(event.date).getDate()}</strong><span>{new Intl.DateTimeFormat('en', { month: 'short' }).format(new Date(event.date)).toUpperCase()}</span></div></div>
    <div className="event-body"><h3>{event.title}</h3><p className="event-description">{event.description}</p><div className="event-meta"><span><Clock3 size={15} /> {formatTime(event.startTime)}</span><span><MapPin size={15} /> {event.location}</span></div><div className="event-footer"><span><Users size={16} /> {event.attendees.length}/{event.capacity}</span><div className="card-actions"><button className="icon-button" onClick={() => onEdit(event)} aria-label={`Edit ${event.title}`}><Pencil size={16} /></button><button className="icon-button delete" onClick={() => onDelete(event)} aria-label={`Delete ${event.title}`}><Trash2 size={16} /></button><button className="register-button" onClick={() => onRegister(event)} disabled={event.attendees.length >= event.capacity}>{event.attendees.length >= event.capacity ? 'Full' : 'Register'}</button></div></div></div>
  </article>)}</div>
}

function StatCard({ icon, label, value, tone }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></article>
}

export default App
