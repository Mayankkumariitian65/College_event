
import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import API from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verify and restore session after page refresh
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/profile");

        const currentUser = response.data.user;

        setUser(currentUser);
        localStorage.setItem(
          "user",
          JSON.stringify(currentUser)
        );

      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Save authenticated session
  const saveSession = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    setUser(data.user);
  };

  // Register student
  const register = async (userData) => {
    const response = await API.post(
      "/auth/register",
      userData
    );

    saveSession(response.data);

    return response.data;
  };

  // Login student, organizer or admin
  const login = async (credentials) => {
    const response = await API.post(
      "/auth/login",
      {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password
      }
    );

    saveSession(response.data);

    return response.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
