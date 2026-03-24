import React from 'react'
import { useSelector } from 'react-redux';
import './css/Footer.css'
import { 
    APP_VERSION,  
    BUIELD_VERSION,
    ORGANIZATIONS  
} from '../config/constants'; 
const CurrentYear = () => new Date().getFullYear(); 

export default function Footer() {
    const org = useSelector(state => state.organization.OrgName);
  return (
    <div className="footer-inner">
      <span>© {org}, {CurrentYear()}. All Rights Reserved.</span>
      <span className="muted">Code Version: {APP_VERSION} • Build: {BUIELD_VERSION}</span>
    </div>
  );
}