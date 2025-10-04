import { Link } from "react-router";

const Sidebar = () => {
  return (
    <aside className="w-48 bg-gray-200 h-screen p-4">
      <ul className="space-y-2">
        <li><Link to="/dashboard">Dashboard</Link></li>
        <li><Link to="/teachers">Teachers</Link></li>
        <li><Link to="/positions">Positions</Link></li>
      </ul>
    </aside>
  );
};

export default Sidebar;
