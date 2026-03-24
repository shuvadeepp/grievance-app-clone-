// import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './layout/Layout'
import Dashboard from './pages/Dashboard';
import PostComplaint from './pages/PostComplaint';
import RegisteredGrievance from './pages/RegisteredGrievance';
import { Toaster } from "react-hot-toast";

export default function App(){
  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        {/* All pages share the Layout (Header + Sidebar + Footer) */}
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="/post-complaint" element={<PostComplaint />} />
          <Route path="/registered-grievance" element={<RegisteredGrievance />} />
          {/* fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}