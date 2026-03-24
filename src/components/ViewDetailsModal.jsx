// src/components/ViewDetailsModal.jsx
import React from "react";
import Modal from "react-modal";
import "../components/style/ViewDetailsModal.css";
import { CATEGORY } from "../DB/Categories.js";
import { SUBCATEGORY } from "../DB/Subcategories.js";
import { WARDS } from "../DB/Wards.js";
import { ZONES } from "../DB/Zones.js"; 
import { Status } from "../DB/Status.js";
import { getPendingDays } from "../components/getPendingDays";
import { HandleCopyToken } from "../components/HandleCopyToken";

Modal.setAppElement("#root");


  const getCategoryName = (categoryId) => CATEGORY[categoryId] || "Unknown Category";
  const getSubcategoryName = (categoryId, subcategoryId) => {
    // console.log("subcategoryId ::::::: ", subcategoryId);
    // console.log(categoryId , "SUBCATEGORY ::::::: ", SUBCATEGORY[categoryId]); 
    return SUBCATEGORY[categoryId]?.[subcategoryId] || "Unknown Subcategory";
  };

    const getWardAndZoneName = (plotId) => {
      const ward = WARDS[plotId] || "Unknown Ward";
      const zone = ZONES.find((z) => z.id === Number(plotId));
      // return `${zone ? zone.name : "Unknown Zone"} - ${ward}`;
      return (
        <>
          {zone ? zone.name : "Unknown Zone"}
          <br />
          {ward}
        </>
      );
    };

    const getStatusText = (statusId) => Status[statusId] || "Unknown Status";

export default function ViewDetailsModal({ modalData, closeModal }) {
  // console.log("modalData :::::: ", modalData);
  return (
    <Modal
      isOpen={!!modalData}
      onRequestClose={closeModal}
      contentLabel="Grievance Details"
      overlayClassName="vdm-overlay"
      className="vdm-content"
      closeTimeoutMS={220}
    >
      <header className="vdm-header">
        <div className="vdm-header-left">

          <div>
            <h2 className="vdm-title">Grievance Details</h2>
            <div className="vdm-subtitle">
              Token: <strong>{modalData?.tokenNo ?? "—"}</strong>
              <span
                title="Copy Token"
                style={{
                  cursor: "pointer",
                  marginLeft: 6,
                  verticalAlign: "middle",
                  fontWeight: "bold",
                }}
                onClick={() => HandleCopyToken(modalData.tokenNo)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="9" y="9" width="13" height="13" rx="2" stroke="#555" strokeWidth="2"/>
                  <rect x="3" y="3" width="13" height="13" rx="2" stroke="#555" strokeWidth="2" fill="none"/>
                </svg>
              </span>
              {modalData?.createdAt && (
                <span className="vdm-created">
                  {" | "}
                  {new Date(modalData.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="vdm-header-right">
          <button className="vdm-btn vdm-btn-ghost" onClick={closeModal} aria-label="Close">
            Close
          </button>
        </div>
      </header>

      {modalData ? (
        <main className="vdm-body">
          <section className="vdm-grid">
            <div className="vdm-card">
              <div className="vdm-card-title">Complainant</div>
              <div className="vdm-card-value">{modalData.name || modalData.complainant || "—"}</div>
              <div className="vdm-meta">
                <span>{modalData.mobile || "—"}</span> 
                {" | "} 
                <span>{modalData.email || "—"}</span>
              </div>
            </div>

            <div className="vdm-card">
              <div className="vdm-card-title">Category</div>
              <div className="vdm-card-value">{getCategoryName(modalData.category) || "—"}</div>
              <div className="vdm-card-sub">{getSubcategoryName(modalData.category, modalData.subcategory) || "—"}</div>
            </div>

            <div className="vdm-card">
              <div className="vdm-card-title">Zone / Ward</div>
              <div className="vdm-card-value">
                { getWardAndZoneName(modalData.selPlots) || "Unknown Zone" }
              </div> 
            </div>

            <div className="vdm-card">
              <div className="vdm-card-title">Status</div>
              <div className={`vdm-status ${modalData.appStatus ? "vdm-status--active" : ""}`}>
                {getStatusText(modalData.appStatus) || "—"}
              </div>
              <div className="vdm-card-sub">Pending Days: {getPendingDays(modalData.createdAt) ?? "--"}</div>
            </div>
          </section>

          <section className="vdm-details">
            <h4 className="vdm-section-title">Complaint</h4>
            <p className="vdm-desc">{modalData.desc || "No additional details."}</p>
          </section>
 
        </main>
      ) : null}
    </Modal>
  );
}
