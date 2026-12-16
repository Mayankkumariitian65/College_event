
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Events() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await API.get("/events");
        setEvents(response.data.events || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load events."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="events-page">
      <header className="events-header">
        <h1>Explore College Events</h1>
        <p>Discover exciting events happening on your campus.</p>

        <input
          type="text"
          placeholder="Search events by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </header>

      <section className="events-container">
        <h2>Upcoming Events</h2>

        {loading && <p>Loading events...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && filteredEvents.length === 0 && (
          <p className="empty-message">No events found.</p>
        )}

        <div className="events-grid">
          {filteredEvents.map((event) => (
            <div className="event-card" key={event._id}>
              <span className="event-category">
                {event.category}
              </span>

              <h3>{event.title}</h3>

              <p>{event.description}</p>

              <div className="event-info">
                <span>📍 {event.venue}</span>

                <span>
                  📅 {new Date(event.date).toLocaleDateString("en-IN")}
                </span>

                <span>👥 Capacity: {event.maxCapacity}</span>
              </div>

              <Link
                to={`/events/${event._id}`}
                className="event-btn"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Events;
