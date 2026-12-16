
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const [events, setEvents] = useState([]);

  const [stats, setStats] = useState({
    totalEvents: 0,
    totalRegistrations: 0,
    totalSeats: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setError("");

      // Fetch organizer's own events (admin gets all events)
      const response = await API.get("/events/my");
      const allEvents = response.data.events || [];

      setEvents(allEvents);

      // Fetch registrations for each event
      const registrationResponses = await Promise.all(
        allEvents.map((event) =>
          API.get(`/events/${event._id}/registrations`)
        )
      );

      const totalRegistrations = registrationResponses.reduce(
        (total, item) =>
          total + (item.data.totalRegistrations || 0),
        0
      );

      const totalSeats = registrationResponses.reduce(
        (total, item) =>
          total + (item.data.availableSeats || 0),
        0
      );

      setStats({
        totalEvents: allEvents.length,
        totalRegistrations,
        totalSeats
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Cancel Event
  const handleCancelEvent = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this event?"
    );

    if (!confirmed) return;

    try {
      await API.patch(`/events/${eventId}/cancel`);

      // Refresh dashboard after cancellation
      await fetchDashboard();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel event."
      );
    }
  };

  if (loading) {
    return (
      <p className="page-message">
        Loading dashboard...
      </p>
    );
  }

  return (
    <div className="dashboard-page">

      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h1>Organizer Dashboard</h1>
          <p>Manage your college events and registrations.</p>
        </div>

        <Link
          to="/create-event"
          className="create-event-btn"
        >
          + Create Event
        </Link>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Dashboard Statistics */}
      <div className="dashboard-stats">

        <div className="stat-card">
          <h3>Total Events</h3>
          <h2>{stats.totalEvents}</h2>
        </div>

        <div className="stat-card">
          <h3>Total Registrations</h3>
          <h2>{stats.totalRegistrations}</h2>
        </div>

        <div className="stat-card">
          <h3>Available Seats</h3>
          <h2>{stats.totalSeats}</h2>
        </div>

      </div>

      {/* Manage Events */}
      <section className="dashboard-events">

        <h2>Manage Events</h2>

        {events.length === 0 ? (
          <p>
            No events available. Create your first event!
          </p>
        ) : (

          <div className="dashboard-event-list">

            {events.map((event) => (

              <div
                className="dashboard-event-card"
                key={event._id}
              >

                <div>
                  <span
                    className={`dashboard-status ${event.status}`}
                  >
                    {event.status}
                  </span>

                  <h3>{event.title}</h3>

                  <p>📍 {event.venue}</p>

                  <p>
                    📅{" "}
                    {new Date(event.date).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="dashboard-actions">

                  <Link to={`/events/${event._id}`}>
                    View
                  </Link>

                  <Link
                    to={`/events/${event._id}/registrations`}
                  >
                    Students
                  </Link>

                  {event.status !== "cancelled" && (
                    <button
                      onClick={() =>
                        handleCancelEvent(event._id)
                      }
                    >
                      Cancel
                    </button>
                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default Dashboard;
