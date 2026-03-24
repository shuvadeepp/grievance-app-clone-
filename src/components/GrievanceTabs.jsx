import React from 'react';
import './css/GrievanceTabs.css';

const GrievanceTabs = ({ tabs, activeTab, onTabChange }) => {
    // console.log("onTabChange ::::: ", onTabChange);
    return (
        <div className="rg-tabs">
            {tabs.map((tab) => (
                <div
                    key={tab}
                    className={`rg-tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => onTabChange(tab)}
                >
                    {tab}
                </div>
            ))}
        </div>
    );
};

export default GrievanceTabs;
