import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Briefcase,
  Bell,
  LogOut,
  User,
  LayoutDashboard,
  CheckCheck,
} from "lucide-react";
import { logout } from "../../features/auth/authSlice";
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearNotifications,
} from "../../features/notifications/notificationSlice";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { items: notifications, unreadCount } = useSelector(
    (state) => state.notifications
  );
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  useEffect(() => {
    if (user) {
      dispatch(fetchNotifications());
    }
  }, [user, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearNotifications());
    navigate("/login");
  };

  const dashboardPath = user ? `/${user.role}` : "/";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <Briefcase size={22} className="text-info" />
          <span>HireSphere</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/jobs">
                Browse Jobs
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link className="nav-link" to={dashboardPath}>
                  Dashboard
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {!user ? (
              <>
                <Link to="/login" className="btn btn-outline-light btn-sm">
                  Log In
                </Link>
                <Link to="/register" className="btn btn-info btn-sm fw-semibold">
                  Register
                </Link>
              </>
            ) : (
              <>
                {/* Notifications dropdown */}
                <div className="position-relative">
                  <button
                    type="button"
                    className="btn btn-outline-light btn-sm position-relative"
                    onClick={() => setShowNotifMenu((prev) => !prev)}
                    title="Notifications"
                  >
                    <Bell size={17} />
                    {unreadCount > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifMenu && (
                    <div
                      className="card position-absolute end-0 mt-2 shadow border-0"
                      style={{ width: "320px", zIndex: 1050 }}
                    >
                      <div className="card-header bg-white d-flex justify-content-between align-items-center py-2">
                        <span className="fw-semibold small">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            className="btn btn-link btn-sm p-0 text-decoration-none d-flex align-items-center gap-1"
                            onClick={() => dispatch(markAllNotificationsAsRead())}
                          >
                            <CheckCheck size={14} /> Mark all read
                          </button>
                        )}
                      </div>
                      <div
                        className="list-group list-group-flush overflow-auto"
                        style={{ maxHeight: "280px" }}
                      >
                        {notifications.length === 0 ? (
                          <div className="p-3 text-center text-muted small">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n._id}
                              type="button"
                              className={`list-group-item list-group-item-action text-start small ${
                                !n.isRead ? "bg-light fw-semibold" : ""
                              }`}
                              onClick={() => dispatch(markNotificationAsRead(n._id))}
                            >
                              <div>{n.message}</div>
                              <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                                {new Date(n.createdAt).toLocaleString()}
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to={dashboardPath}
                  className="btn btn-outline-info btn-sm d-flex align-items-center gap-1"
                >
                  <LayoutDashboard size={15} />
                  <span className="d-none d-md-inline">{user.name}</span>
                </Link>

                <Link
                  to="/account-settings"
                  className="btn btn-outline-light btn-sm"
                  title="Account Settings"
                >
                  <User size={16} />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-danger btn-sm d-flex align-items-center gap-1"
                >
                  <LogOut size={15} />
                  <span className="d-none d-md-inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
