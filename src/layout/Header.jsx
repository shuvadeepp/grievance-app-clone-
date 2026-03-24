import React from 'react' 
import { useSelector, useDispatch } from 'react-redux';
import { setOrganization } from '../store/organizationSlice';
import { useEffect, useState } from 'react';
import { 
    APP_VERSION,  
    CHKPING, 
    ORGANIZATIONS  
} from '../config/constants';
import Loader from '../components/Loader';

export default function Header() {
    const orgId = useSelector(state => state.organization.OrgIds);
    const orgName = useSelector(state => state.organization.OrgName);
    const dispatch = useDispatch();
    const [isOnline, setIsOnline] = useState(true);
    const [orgLoading, setOrgLoading] = useState(false);
    // Network status check (ping Google favicon)
    useEffect(() => {
        let intervalId;
        async function pingCheck() {
            try {
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 3000);
                await fetch(CHKPING, {
                    method: "HEAD",
                    mode: "no-cors",
                    cache: "no-cache",
                    signal: controller.signal
                });
                clearTimeout(timeout);
                setIsOnline(true);
            } catch (err) {
                setIsOnline(false);
            }
        }
        intervalId = setInterval(pingCheck, 5000);
        pingCheck();
        return () => clearInterval(intervalId);
    }, []);

    // Show loader for 700ms when org changes
    useEffect(() => {
        setOrgLoading(true);
        const timer = setTimeout(() => setOrgLoading(false), 700);
        return () => clearTimeout(timer);
    }, [orgId]);

    // Use imported organizations
    const organizations = ORGANIZATIONS;

    // orgName is now from Redux
    // Return both color and blink speed
    const getDotConfig = orgName => {
        switch (orgName) {
            case 'BMC': return { color: '#4caf50', speed: '1s' }; // green
            case 'BDA': return { color: '#1976d2', speed: '1s' }; // blue
            case 'CRUT': return { color: '#e53935', speed: '1s' }; // red
            case 'BSCL': return { color: '#8e24aa', speed: '1s' }; // purple
            default: return { color: '#1976d2', speed: '1s' };
        }
    };

    const { color, speed } = getDotConfig(orgName);

    // Dot style (always blinking)
    const dotStyle = {
        width: 12,
        height: 12,
        borderRadius: '50%',
        // background: color,
        background: 'red',
        marginRight: 8,
        animation: `blink ${speed} infinite`
    };

    // Inject blink keyframes once
    React.useEffect(() => {
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes blink {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.3; }
            }
        `;
        document.head.appendChild(style);
        return () => {
            if (style.parentNode) style.parentNode.removeChild(style);
        };
    }, []);

    return (
        <>
            {orgLoading && <Loader />}
            <div
                className="header-inner"
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 20px',
                    background: color,   // dynamic header color
                    color: '#fff',
                    transition: 'background 0.3s ease'
                }}
            >
                {/* Project Name */}
                <div className="brand" style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#fff' }}>
                    Grievance Redressal System
                </div>

                {/* Actions */}
                <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{
                        color: isOnline ? 'white' : 'red',
                        fontWeight: 'bold',
                        marginRight: '8px'
                    }}>
                        {isOnline ? '🟢 Online' : '🔴 Offline'}
                    </span>
                    <span style={{ color: '#fff' }}>{APP_VERSION}</span>
                    <select
                        value={orgId}
                        onChange={e => dispatch(setOrganization(Number(e.target.value)))}
                        style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: `1px solid ${color}`,
                            background: '#f5faff',
                            color: color,
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            boxShadow: `0 2px 6px ${color}33`,
                            outline: 'none',
                            cursor: 'pointer',
                            transition: 'border 0.2s, color 0.2s'
                        }}
                    >
                        {organizations.map(o => (
                            <option
                                key={o.id}
                                value={o.id}
                                style={{
                                    background: '#fff',
                                    color: '#333',
                                    fontWeight: 'bold'
                                }}
                            >
                                {o.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </>
    )
}
