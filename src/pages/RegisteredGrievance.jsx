import { useSelector } from "react-redux";
import React, { useState } from "react";
import "./css/RegisteredGrievance.css";
import Modal from "react-modal";
import { toast, Toaster } from "react-hot-toast";
import DB from "../DB/db.json";
import { CATEGORY } from "../DB/Categories.js";
import { SUBCATEGORY } from "../DB/Subcategories.js";
import { COMPLAINT_TYPE } from "../DB/ComplaintType.js";
import { Status, STATUS_COLORS } from "../DB/Status.js";
import { WARDS } from "../DB/Wards.js";
import { ZONES } from "../DB/Zones.js";
import { getPendingDays } from "../components/getPendingDays";
import { HandleCopyToken } from "../components/HandleCopyToken";
import ViewDetailsModal from "../components/ViewDetailsModal";
import OfficerActionModal from "../components/OfficerActionModal";
import Loader from '../components/Loader';
import GrievanceTabs from "../components/GrievanceTabs";
// Modal.setAppElement("#root");

export default function RegisteredGrievance() {

  const [modalData, setModalData] = useState(null);
  const [officerModalData, setOfficerModalData] = useState(null);
  const [activeTab, setActiveTab] = useState("New");
  const orgId = useSelector(state => state.organization.OrgIds);

  // console.log(orgId); 

  const openModal = (data) => {
    setModalData(data);
  };

  const closeModal = () => {
    setModalData(null);
  };

  const openOfficerModal = (data) => {
    setOfficerModalData(data);
  };

  const closeOfficerModal = () => {
    setOfficerModalData(null);
  };

  // const handleCopy = (token) => {
  //   const textarea = document.createElement("textarea");
  //   textarea.value = token;
  //   document.body.appendChild(textarea);
  //   textarea.select();
  //   document.execCommand("copy");
  //   document.body.removeChild(textarea);
  //   toast.success("Token copied to clipboard!");
  // };

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [showAll, setShowAll] = useState(false);
  const [showAllLoading, setShowAllLoading] = useState(false);

  // Filter complaints by orgId (if orgId is 1, show all; otherwise, filter)
  const filteredComplaints = orgId && orgId !== 1
    ? DB.complaints.filter(c => c.org === orgId)
    : DB.complaints;
  const sortedComplaints = [...filteredComplaints].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  // If showAll is true, show all complaints, else paginate
  const paginatedComplaints = showAll
    ? sortedComplaints
    : sortedComplaints.slice(
      (currentPage - 1) * recordsPerPage,
      currentPage * recordsPerPage
    );
  const totalRecords = filteredComplaints.length;
  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setShowAll(false);
  };

  // Show All handler
  const handleShowAll = () => {
    setShowAllLoading(true);
    setTimeout(() => {
      if (showAll) {
        setShowAll(false);
        setCurrentPage(1);
      } else {
        setShowAll(true);
      }
      setShowAllLoading(false);
    }, 600);
  };

  const getCategoryName = (categoryId) => CATEGORY[categoryId] || "Unknown Category";
  const getSubcategoryName = (categoryId, subcategoryId) => {
    // console.log("subcategoryId ::::::: ", subcategoryId);
    // console.log(categoryId , "SUBCATEGORY ::::::: ", SUBCATEGORY[categoryId]); 
    return SUBCATEGORY[categoryId]?.[subcategoryId] || "Unknown Subcategory";
  };

  const getStatusText = (statusId) => Status[statusId] || "Unknown Status";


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



  return (
    <section className="page">
      <Toaster />
      <div className="rg-breadcrumbs">
        Manage Grievance / <strong>Registered Grievance</strong>
      </div>

      <div className="rg-card">
        <div className="rg-card-header">
          <GrievanceTabs
            tabs={["New", "Review", "Reopened", "On hold", "Resolved", "Discarded", "All"]}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>

        <div className="rg-table-wrap">
          <table className="rg-table">
            <thead>
              <tr>
                <th>Sl#</th>
                <th>Category/ Sub Category</th>
                <th>Token No.</th>
                <th>Registration Date &amp; Time</th>
                <th>Complainant Details</th>
                <th>Complaint Details</th>
                {/* <th>Department</th>
                <th>Expected Resolution</th> */}
                <th>Zone / Ward</th>
                <th>Status</th>
                <th>Action</th>
                <th>Pending Days</th>
              </tr>
            </thead>

            <tbody>

              {paginatedComplaints.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '32px 0', fontWeight: 'bold', color: '#888' }}>
                    No Record Found
                  </td>
                </tr>
              ) : (
                paginatedComplaints.map((row, index) => (


                  <tr key={index}>
                    <td>{(currentPage - 1) * recordsPerPage + index + 1}</td>
                    <td>
                      <div className="rg-cat">{getCategoryName(row.category)}</div>
                      <div className="rg-sub">{getSubcategoryName(row.category, row.subcategory)}</div>
                    </td>
                    <td>
                      <a
                        href="#"
                        className="rg-token-link"
                        onClick={(e) => {
                          e.preventDefault();
                          openModal(row);
                        }}
                        style={{ fontWeight: "bold", textDecoration: "none" }}
                      >
                        {row.tokenNo}
                      </a>{" "}
                      <span
                        title="Copy Token"
                        style={{
                          cursor: "pointer",
                          marginLeft: 6,
                          verticalAlign: "middle",
                          fontWeight: "bold",
                        }}
                        onClick={() => HandleCopyToken(row.tokenNo)}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <rect x="9" y="9" width="13" height="13" rx="2" stroke="#555" strokeWidth="2" />
                          <rect x="3" y="3" width="13" height="13" rx="2" stroke="#555" strokeWidth="2" fill="none" />
                        </svg>
                      </span>
                    </td>
                    <td>
                      {new Date(row.createdAt)
                        .toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
                        .replaceAll("/", "-")
                        .split(", ")
                        .map((part, i) => (
                          <div key={i}>{part}</div>
                        ))}
                    </td>
                    <td className="rg-complainant">
                      <div className="rg-cat">{row.name || "--"}</div>
                      <div className="rg-sub">{row.mobile || "--"}</div>
                      <div className="rg-sub">{row.email || "--"}</div>
                    </td>
                    <td className="rg-complaint">
                      {row.desc && row.desc.length > 60 ? (
                        <>
                          {row.desc.slice(0, 60)}...
                          <a
                            href="#"
                            style={{ marginLeft: 4, color: "#007bff", cursor: "pointer", textDecoration: "underline" }}
                            onClick={e => {
                              e.preventDefault();
                              openModal(row);
                            }}
                          >
                            Read more ↓
                          </a>
                        </>
                      ) : (
                        row.desc || "--"
                      )}
                    </td>
                    {/* <td className="rg-dept">{row.department || "--"}</td>
                    <td>{row.resolution}</td> */}
                    <td><div className="rg-cat">{getWardAndZoneName(row.selPlots)}</div></td>
                    <td>
                      <span
                        className="rg-status"
                        style={{
                          backgroundColor: STATUS_COLORS[row.appStatus]?.bg || "#6b7280",
                          color: STATUS_COLORS[row.appStatus]?.text || "#ffffff",
                        }}
                      >
                        {getStatusText(row.appStatus) || "--"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="rg-action-btn"
                        onClick={() => openOfficerModal(row)}
                      >
                        View
                      </button>
                    </td>
                    <td className="rg-pending">{getPendingDays(row.createdAt) || "--"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rg-card-footer">
          <div>
            {showAll
              ? `Showing 1 - ${totalRecords} of ${totalRecords} records`
              : `Showing ${(currentPage - 1) * recordsPerPage + 1} - ${Math.min(currentPage * recordsPerPage, totalRecords)} of ${totalRecords} records`}
          </div>

          <div className="rg-pagination">
            {!showAll && (
              <>
                <button
                  className="rg-pg"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    className={`rg-pg${currentPage === i + 1 ? " active" : ""}`}
                    onClick={() => handlePageChange(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  className="rg-pg"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Next
                </button>
              </>
            )}
            {/* Only show Show All button if more than recordsPerPage */}
            {totalRecords > recordsPerPage && (
              <button
                className="rg-pg rg-show-all"
                style={{ marginLeft: 12 }}
                disabled={showAllLoading}
                onClick={handleShowAll}
              >
                {showAllLoading ? <Loader /> : showAll ? "Show Paginated" : "Show All"}
              </button>
            )}
          </div>
        </div>
      </div>
      {/* Reusable modal component — nothing modal-specific in this page */}
      <ViewDetailsModal modalData={modalData} closeModal={closeModal} />
      <OfficerActionModal modalData={officerModalData} closeModal={closeOfficerModal} />
    </section>
  );
}
