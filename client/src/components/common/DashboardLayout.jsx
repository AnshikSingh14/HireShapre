import { NavLink, Outlet } from "react-router-dom";

const DashboardLayout = ({ title, links }) => {
  return (
    <div className="container py-4">
      <div className="row g-4">
        <aside className="col-lg-3">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-bold py-3 border-bottom">
              {title}
            </div>
            <div className="list-group list-group-flush">
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `list-group-item list-group-item-action d-flex align-items-center gap-2 py-2.5 ${
                        isActive ? "active fw-semibold" : ""
                      }`
                    }
                  >
                    {Icon && <Icon size={17} />}
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </aside>

        <main className="col-lg-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
