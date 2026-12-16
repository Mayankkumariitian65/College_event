
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user } = useAuth();

  const handleExplore = () => {
    if (!user) return "/login";

    if (user.role === "student") return "/events";

    return "/dashboard";
  };

  return (
    <div className="home-page">

      <section className="hero">

        <h1>
          Discover. Participate. Celebrate.
        </h1>

        <p>
          Explore exciting college events, register online,
          and stay connected with campus activities.
        </p>

        <Link
          to={handleExplore()}
          className="primary-btn"
        >
          {user?.role === "student"
            ? "Explore Events"
            : user
            ? "Open Dashboard"
            : "Explore Events"}
        </Link>

      </section>

    </div>
  );
}

export default Home;
