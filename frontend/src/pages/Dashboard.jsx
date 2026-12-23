
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);

  const [stats, setStats] = useState({
    totalEvents: 0,
    totalRegistrations: 0,
    totalSeats: 0
  });

  const [organizer, setOrganizer] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchDashboard = async () => {
    try {
      setError("");

      const response = await API.get("/events/my");
      const allEvents = response.data.events || [];

      setEvents(allEvents);

      const registrationResponses = await Promise.all(
        allEvents.map(event =>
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

      if (isAdmin) {
        const userResponse = await API.get("/auth/users");
        setUsers(userResponse.data.users || []);
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleCreateOrganizer = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      await API.post("/auth/organizers", organizer);

      setMessage("Organizer created successfully!");

      setOrganizer({
        name: "",
        email: "",
        password: ""
      });

      const response = await API.get("/auth/users");
      setUsers(response.data.users || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create organizer."
      );
    }
  };

  const handleCancelEvent = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this event?"
    );

    if (!confirmed) return;

    try {
      await API.patch(`/events/${eventId}/cancel`);
      await fetchDashboard();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel event."
      );
    }
  };

  if (loading) {
    return <p className="page-message">Loading dashboard...</p>;
  }

  return (
    <div className="dashboard-page">

      <div className="dashboard-header">
        <div>
          <h1>
            {isAdmin ? "Admin Dashboard" : "Organizer Dashboard"}
          </h1>

          <p>
            Welcome, {user?.name}. Manage your events and activities.
          </p>
        </div>

        <Link to="/create-event" className="create-event-btn">
          + Create Event
        </Link>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {message && (
        <div className="success-message">{message}</div>
      )}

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

      {isAdmin && (
        <>
          <section className="dashboard-events">
            <h2>Create Organizer Account</h2>

            <form onSubmit={handleCreateOrganizer}>

              <div className="form-group">
                <label>Organizer Name</label>
                <input
                  type="text"
                  value={organizer.name}
                  onChange={e =>
                    setOrganizer({
                      ...organizer,
                      name: e.target.value
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Organizer Email</label>
                <input
                  type="email"
                  value={organizer.email}
                  onChange={e =>
                    setOrganizer({
                      ...organizer,
                      email: e.target.value
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Temporary Password</label>
                <input
                  type="password"
                  minLength={6}
                  value={organizer.password}
                  onChange={e =>
                    setOrganizer({
                      ...organizer,
                      password: e.target.value
                    })
                  }
                  required
                />
              </div>

              <button type="submit">
                Create Organizer
              </button>

            </form>
          </section>

          <section className="dashboard-events">
            <h2>Registered Users ({users.length})</h2>

            <div className="student-table-wrapper">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map(item => (
                    <tr key={item._id}>
                      <td>{item.name}</td>
                      <td>{item.email}</td>
                      <td>{item.role}</td>
                      <td>
                        {new Date(item.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <section className="dashboard-events">
        <h2>Manage Events</h2>

        {events.length === 0 ? (
          <p>No events available. Create your first event!</p>
        ) : (
          <div className="dashboard-event-list">

            {events.map(event => (
              <div
                className="dashboard-event-card"
                key={event._id}
              >
                <div>
                  <span className={`dashboard-status ${event.status}`}>
                    {event.status}
                  </span>

                  <h3>{event.title}</h3>
                  <p>📍 {event.venue}</p>

                  <p>
                    📅 {new Date(event.date).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="dashboard-actions">
                  <Link to={`/events/${event._id}`}>
                    View
                  </Link>

                  <Link to={`/events/${event._id}/registrations`}>
                    Students
                  </Link>

                  {event.status !== "cancelled" && (
                    <button onClick={() => handleCancelEvent(event._id)}>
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
