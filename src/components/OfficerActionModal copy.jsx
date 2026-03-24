import React from "react";
import Modal from "react-modal";
import "./style/OfficerActionModal.css";
import { CATEGORY } from "../DB/Categories.js";
import { SUBCATEGORY } from "../DB/Subcategories.js";
import { WARDS } from "../DB/Wards.js";
import { ZONES } from "../DB/Zones.js"; 
import { Status } from "../DB/Status.js";
import { HandleCopyToken } from "../components/HandleCopyToken";
import { COMPLAINT_TYPE } from "../DB/ComplaintType.js";

Modal.setAppElement("#root");

  const getCategoryName = (categoryId) => CATEGORY[categoryId] || "Unknown Category";
  const getSubcategoryName = (categoryId, subcategoryId) => {
    // console.log("subcategoryId ::::::: ", subcategoryId);
    // console.log(categoryId , "SUBCATEGORY ::::::: ", SUBCATEGORY[categoryId]); 
    return SUBCATEGORY[categoryId]?.[subcategoryId] || "Unknown Subcategory";
  };
  const getComplaintTypeName = (typeId) => COMPLAINT_TYPE[typeId] || "Unknown Type";

export default function OfficerActionModal({ modalData, closeModal }) {
  return (
    <Modal
      isOpen={!!modalData}
      onRequestClose={closeModal}
      contentLabel="Take Action"
      overlayClassName="oam-overlay"
      className="oam-content"
      closeTimeoutMS={220}
    >
      <header className="oam-header">
        <div className="oam-header-left">
          <h2 className="oam-title">Take Action</h2>
        </div>
        <div className="oam-header-right">
          <button className="oam-btn oam-btn-ghost" onClick={closeModal} aria-label="Close">
            {" x "}
          </button>
        </div>
      </header>

      {modalData ? (
        <main className="oam-body">
          <section className="oam-details">
            <h4 className="oam-section-title">Complainant Details</h4>
            <div className="oam-grid">
              <div className="oam-row">
                <span className="oam-label">Name:</span>
                <span className="oam-value">{modalData.name || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Mobile:</span>
                <span className="oam-value">{modalData.mobile || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Email:</span>
                <span className="oam-value">{modalData.email || "—"}</span>
              </div>
            </div>
          </section>

          <section className="oam-details">
            <h4 className="oam-section-title">Complaint Details</h4>
            <div className="oam-grid">
              <div className="oam-row">
                <span className="oam-label">Token No.:</span>
                <span className="oam-value">{modalData.tokenNo || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Complaint Type:</span>
                <span className="oam-value">{getComplaintTypeName(modalData.complaint_type) || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Category:</span>
                <span className="oam-value">{getCategoryName(modalData.category) || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Subcategory:</span>
                <span className="oam-value">{getSubcategoryName(modalData.category, modalData.subcategory) || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Location:</span>
                <span className="oam-value">{modalData.locality || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Address:</span>
                <span className="oam-value">{modalData.selLandmark || "—"}</span>
              </div>
              <div className="oam-row">
                <span className="oam-label">Details:</span>
                <span className="oam-value">{modalData.desc || "No additional details."}</span>
              </div>
            </div>
          </section>

          <section className="oam-action">
            <h4 className="oam-section-title">Take Action</h4>
            <div className="oam-grid">
              <div className="oam-row">
                <label className="oam-label">Status:</label>
                <select className="form-control">
                  <option value="">--Select--</option>
                  {Object.entries(Status).map(([key, Value]) => (
                    <option key={key} value={key}>{Value}</option>
                  ))}
                </select>
              </div>
              <div className="oam-row">
                <label className="oam-label">Upload Document:</label>
                <input type="file" className="form-control" accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls" />
              </div>
              <div className="oam-row">
                <label className="oam-label">Field Visit Report Done:</label>
                <div>
                  <label>
                    <input type="radio" name="fieldVisit" value="Yes" /> Yes
                  </label>
                  <label>
                    <input type="radio" name="fieldVisit" value="No" /> No
                  </label>
                </div>
              </div>
              <div className="oam-row">
                <label className="oam-label">Remarks:</label>
                <textarea className="form-control" maxLength={500}></textarea>
              </div>
            </div>
            <div className="oam-action-buttons">
              <button className="oam-btn oam-btn-primary">Submit</button>
              <button className="oam-btn oam-btn-secondary" onClick={closeModal}>Reset</button>
            </div>
          </section>
        </main>
      ) : null}
    </Modal>
  );
}