import React from 'react'
import Header from './Header'
import Sidebar from './Sidebar'
import Footer from './Footer'
import { Outlet } from 'react-router-dom'


export default function Layout(){
    return (
        <div className="app">
            <aside className="sidebar">
                <Sidebar />
            </aside>


            <header className="header">
                <Header />
            </header>


            <main className="main">
                <Outlet />
            </main>


            <footer className="footer">
                <Footer />
            </footer>
        </div>
    )
}