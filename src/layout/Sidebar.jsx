import React, {useState} from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Loader from '../components/Loader'
import "./css/Sidebar.css"

export default function Sidebar() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const user = useSelector(state => state.organization.OrgName);
    // console.log(user)
    const handleNav = (to) => {
        setLoading(true);
        navigate(to);
        setTimeout(() => setLoading(false), 700); // Simulate loading, adjust as needed
    };

    return (
        <div className="sidebar-inner">
            {loading && <Loader />}
            {/* User section */}
            <div className="user">
                <div className="avatar" />
                <div>
                    <div className="name">Super Admin</div>
                    <div className="role">{user}</div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="nav">
                <h6>Dashboard</h6>
                <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : undefined}>
                    <span>🏠</span><span>Dashboard</span>
                </NavLink>

                <h6>Manage Grievance</h6>
                <NavLink to="/post-complaint" className={({ isActive }) => isActive ? 'active' : undefined}>
                    <span>📝</span><span>Post Complaint</span>
                </NavLink>
                <NavLink to="/registered-grievance" className={({ isActive }) => isActive ? 'active' : undefined}>
                    <span>📝</span><span>Registered Grievance</span>
                </NavLink> 
                <a href="#"><span>💳</span><span>Compensation Payment</span></a>
                <a href="#"><span>👁️</span><span>View Suggestion</span></a>

                <h6>Reports</h6>
                <a href="#"><span>📊</span><span>Reports</span></a>
            </nav>
        </div>
    )
}
