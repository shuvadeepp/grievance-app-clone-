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

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs from "dayjs";

Modal.setAppElement("#root");

const getCategoryName = (categoryId) => CATEGORY[categoryId] || "Unknown Category";
const getSubcategoryName = (categoryId, subcategoryId) => {
  // console.log("subcategoryId ::::::: ", subcategoryId);
  // console.log(categoryId , "SUBCATEGORY ::::::: ", SUBCATEGORY[categoryId]); 
  return SUBCATEGORY[categoryId]?.[subcategoryId] || "Unknown Subcategory";
};
const getComplaintTypeName = (typeId) => COMPLAINT_TYPE[typeId] || "Unknown Type";

export default function OfficerActionModal({ modalData, closeModal }) {

  const handleDateChange = (newValue) => {
    setForm((prev) => ({
      ...prev,
      visitDateTime: newValue ? newValue.format("YYYY-MM-DDTHH:mm") : "",
    }));
  };
  // console.log("modalData ::::::: ", modalData.tokenNo)
  const display = (value, fallback = "—") => value === null || value === undefined || value === "" ? fallback : value;

  // --- Take Action form state ---
  const RESET_FORM = {
    status: "",
    file: null,
    fieldVisit: "No",
    visitType: "Outsourced",
    companyName: "",
    fieldPerson: "",
    visitDateTime: "",
    problemDescription: "",
    asIsStatus: "",
    actionTaken: "",
    closingDateTime: "",
    materialUsed: "",
    remarks: "",
  };

  const [form, setForm] = React.useState(RESET_FORM);

  // Reset form every time the modal opens for a new complaint
  React.useEffect(() => {
    if (modalData) {
      setForm(RESET_FORM);
    }
  }, [modalData?.id]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    setForm((prev) => {
      const next = {
        ...prev,
        [name]: type === "file" ? files?.[0] || null : value,
      };

      if (name === "workDoneBy" && value === "In-house") {
        next.companyName = "";
      }

      return next;
    });
  };


  const handleFile = (e) => {
    setForm((s) => ({ ...s, file: e.target.files?.[0] || null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.status) {
      alert("Please select a status before submitting.");
      return;
    }

    const recordId = modalData?.id;
    const tokenNo = modalData?.tokenNo;

    console.log("🔍 modalData :", modalData);

    if (!recordId) {
      alert("No record ID found in modalData. Cannot update.");
      return;
    }

    try {
      // PATCH directly using the record's id (no GET needed — modalData already has it)
      const patchRes = await fetch(
        `http://localhost:3000/complaints/${recordId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ appStatus: form.status }),
        }
      );

      if (!patchRes.ok) throw new Error("Failed to update complaint status.");

      // const updated = await patchRes.json();
      // console.log("✅ Updated complaint:", updated);

      if (typeof closeModal === "function") closeModal();
    } catch (err) {
      console.error("Error submitting action:", err);
      alert(`Error: ${err.message}`);
    }
  };

  const handleReset = () => {
    setForm({ status: "", file: null, fieldVisit: "No", remarks: "" });
    if (typeof closeModal === "function") closeModal();
  };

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
          <button className="oam-close-btn" onClick={closeModal} aria-label="Close">
            <span className="oam-close-icon" title="Close">×</span>
          </button>
        </div>
      </header>
      <main className="oam-body">
        <section className="oam-details">
          <h4 className="oam-section-title">Complainant Details</h4>
        </section>
      </main>
      {modalData ? (
        <div className="table-responsive">
          <table className="table table-sm table-striped table-bordered align-middle">
            <tbody>
              <tr>
                <th scope="row" style={{ width: "30%" }}>Token No.</th>
                <td>{display(modalData.tokenNo)}</td>
              </tr>

              <tr>
                <th scope="row">Complaint Type</th>
                <td>{display(getComplaintTypeName(modalData.complaint_type))}</td>
              </tr>

              <tr>
                <th scope="row">Category</th>
                <td>{display(getCategoryName(modalData.category))}</td>
              </tr>

              <tr>
                <th scope="row">Subcategory</th>
                <td>{display(getSubcategoryName(modalData.category, modalData.subcategory))}</td>
              </tr>

              <tr>
                <th scope="row">Location</th>
                <td>{display(modalData.locality)}</td>
              </tr>

              <tr>
                <th scope="row">Address</th>
                <td>{display(modalData.selLandmark)}</td>
              </tr>

              <tr>
                <th scope="row">Details</th>
                <td>{display(modalData.desc, "No additional details.")}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
      <hr />
      <main className="oam-body">
        <section className="oam-details">
          <h4 className="oam-section-title">Take Action</h4>
          {/* --- Added Take Action table-form below (only added; existing code not modified) --- */}
          <form onSubmit={handleSubmit} className="mb-3">
            <div className="table-responsive">
              <table className="table table-sm table-borderless align-middle">
                <tbody>
                  <tr>
                    <th scope="row" style={{ width: "30%" }}>Status</th>
                    <td>
                      <select
                        name="status"
                        className="form-select form-select-sm"
                        value={form.status}
                        onChange={handleChange}
                        aria-label="Select status"
                      >
                        <option value="">-- Select --</option>
                        {Object.entries(Status).map(([key, value]) => (
                          <option key={key} value={key}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>

                  <tr>
                    <th scope="row">Upload Document</th>
                    <td>
                      <input
                        type="file"
                        name="file"
                        className="form-control form-control-sm"
                        accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls"
                        onChange={handleFile}
                      />
                      {form.file && (
                        <small className="d-block mt-1 text-truncate" title={form.file.name}>
                          Selected: {form.file.name}
                        </small>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <th scope="row">Field Visit Report Done</th>
                    <td>
                      <div className="form-check form-check-inline">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="fieldVisit"
                          id="fvYes"
                          value="Yes"
                          checked={form.fieldVisit === "Yes"}
                          onChange={handleChange}
                        />
                        <label className="form-check-label" htmlFor="fvYes">Yes</label>
                      </div>

                      <div className="form-check form-check-inline">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="fieldVisit"
                          id="fvNo"
                          value="No"
                          checked={form.fieldVisit === "No"}
                          onChange={handleChange}
                        />
                        <label className="form-check-label" htmlFor="fvNo">No</label>
                      </div>
                    </td>
                  </tr>


                  {form.fieldVisit === "Yes" && (
                    <tr>
                      <td colSpan="2" style={{ paddingTop: 0 }}>
                        <div className="p-3 border rounded" style={{ background: "#fff" }}>
                          {/* Field Visit Type */}
                          <div className="mb-2">
                            <label className="d-block mb-1">Type :</label>
                            <div className="form-check form-check-inline">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="visitType"
                                id="visitOutsourced"
                                value="Outsourced"
                                checked={form.visitType === "Outsourced"}
                                onChange={handleChange}
                              />
                              <label className="form-check-label" htmlFor="visitOutsourced">Outsourced</label>
                            </div>
                            <div className="form-check form-check-inline">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="visitType"
                                id="visitInhouse"
                                value="In-house"
                                checked={form.visitType === "In-house"}
                                onChange={handleChange}
                              />
                              <label className="form-check-label" htmlFor="visitInhouse">In-house</label>
                            </div>
                          </div>
                          {/* {console.log("workDoneBy :::: " + form.visitType)} */}
                          {form.fieldVisit === "Yes" && form.visitType === "Outsourced" && (
                            /* Company Name */
                            <div className="mb-2">
                              <label htmlFor="companyName" className="form-label">Company Name :</label>
                              <input
                                type="text"
                                id="companyName"
                                name="companyName"
                                className="form-control form-control-sm"
                                value={form.companyName}
                                onChange={handleChange}
                                placeholder="Enter company name"
                              />
                            </div>
                          )}

                          {/* Name of Field Person */}
                          <div className="mb-2">
                            <label htmlFor="fieldPerson" className="form-label">Name of Field Person :</label>
                            <input
                              type="text"
                              id="fieldPerson"
                              name="fieldPerson"
                              className="form-control form-control-sm"
                              value={form.fieldPerson}
                              onChange={handleChange}
                              placeholder="Enter name"
                              required
                            />
                          </div>

                          {/* Date & Time of Visit */}
                          <div className="mb-2 row">
                            <div className="col-6">
                              <label className="form-label">Date & Time of Visit :</label>
                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DateTimePicker
                                  label="Select Date & Time"
                                  format="DD/MM/YYYY HH:mm"
                                  value={form.visitDateTime ? dayjs(form.visitDateTime) : null}
                                  onChange={handleDateChange}
                                  slotProps={{
                                    textField: { size: "small", fullWidth: true, required: true },
                                  }}
                                />
                              </LocalizationProvider>
                            </div>
                            <div className="col-6" />
                          </div>

                          {/* Problem Description */}
                          <div className="mb-2">
                            <label htmlFor="problemDescription" className="form-label">Problem Description :</label>
                            <textarea
                              id="problemDescription"
                              name="problemDescription"
                              className="form-control"
                              rows="3"
                              maxLength={200}
                              value={form.problemDescription}
                              onChange={handleChange}
                              placeholder="Describe the problem (max 200 chars)"
                            />
                            <small className="text-muted">
                              Maximum 200 Characters Remaining: {200 - (form.problemDescription?.length || 0)}
                            </small>
                          </div>
                          {/* As Is status */}
                          <div className="mb-2">
                            <label htmlFor="asIsStatus" className="form-label">As Is status :</label>
                            <textarea
                              id="asIsStatus"
                              name="asIsStatus"
                              className="form-control"
                              rows="3"
                              maxLength={500}
                              value={form.asIsStatus}
                              onChange={handleChange}
                              placeholder="Enter status (max 500 chars)"
                            />
                            <small className="text-muted">
                              Maximum 500 Characters Remaining: {500 - (form.asIsStatus?.length || 0)}
                            </small>
                          </div>

                          {/* Action Taken */}
                          <div className="mb-2">
                            <label htmlFor="actionTaken" className="form-label">Action Taken :</label>
                            <input
                              type="text"
                              id="actionTaken"
                              name="actionTaken"
                              className="form-control form-control-sm"
                              value={form.actionTaken}
                              onChange={handleChange}
                              placeholder="Enter action taken"
                              maxLength={200}
                              required={form.fieldVisit === "Yes"}
                            />
                            <small className="text-muted">
                              Maximum 200 Characters Remaining: {200 - (form.actionTaken?.length || 0)}
                            </small>
                          </div>

                          {/* Closing Date & Time */}
                          <div className="mb-2 row">
                            <div className="col-6">
                              <label htmlFor="closingDateTime" className="form-label">Closing Date & Time :</label>
                              <input
                                type="datetime-local"
                                id="closingDateTime"
                                name="closingDateTime"
                                className="form-control form-control-sm"
                                value={form.closingDateTime}
                                onChange={handleChange}
                                required={form.fieldVisit === "Yes"}
                              />
                            </div>

                            {/* optional quick-fill button to set current date/time */}
                            <div className="col-6 d-flex align-items-end">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary ms-2"
                                onClick={() => {
                                  const now = new Date();
                                  const pad = (n) => String(n).padStart(2, "0");
                                  const formatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
                                  setForm(prev => ({ ...prev, closingDateTime: formatted }));
                                }}
                              >
                                Use Now
                              </button>
                            </div>
                          </div>

                          {/* Material Used */}
                          <div className="mb-2">
                            <label htmlFor="materialUsed" className="form-label">Material Used :</label>
                            <input
                              type="text"
                              id="materialUsed"
                              name="materialUsed"
                              className="form-control form-control-sm"
                              value={form.materialUsed}
                              onChange={handleChange}
                              placeholder="e.g. LED tube, cable, bolts..."
                              maxLength={250}
                            />
                            <small className="text-muted">(Optional)</small>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}

                  <tr>
                    <th scope="row">Remarks</th>
                    <td>
                      <textarea
                        name="remarks"
                        className="form-control form-control-sm"
                        maxLength={500}
                        rows={3}
                        value={form.remarks}
                        onChange={handleChange}
                        placeholder="Enter remarks (max 500 characters)"
                      />
                      <small className="text-danger">{form.remarks.length}/500</small>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="d-flex gap-2 mt-3 justify-content-end w-100">
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
                Reset
              </button>
              <button type="submit" className="btn btn-success btn-sm">
                Submit
              </button>
            </div>
          </form>
        </section>
      </main>
    </Modal>
  );
}
