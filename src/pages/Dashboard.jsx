import React from 'react'
import { Link } from 'react-router-dom'


export default function Dashboard(){
    return (
        <section className="page">
            <h2>Welcome to Dashboard</h2>
            <div className="subtitle">Welcome! Quick link to create a new grievance.</div>
            <div className="actions">
                <Link to="/post-complaint" className="btn btn-primary">Post Complaint</Link>
            </div>
        </section>
    )
}