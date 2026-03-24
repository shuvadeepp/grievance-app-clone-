import React, { useEffect, useRef, useState } from "react";
import Modal from "react-modal";
import "../components/style/ConfirmModal.css";

Modal.setAppElement("#root");

export default function ConfirmModal({ isOpen, onConfirm, onCancel, tokenNumber, onClose, }) {

  const [copied, setCopied] = useState(false);
  const copyRef = useRef(null);

  useEffect(() => {
    if (!isOpen) setCopied(false);
  }, [isOpen, tokenNumber]);
 
  const handleCopy = async () => {
    if (!tokenNumber) return;
 
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(tokenNumber);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
        return;
      } catch (err) { 
        console.warn("navigator.clipboard failed, using fallback", err);
      }
    }

  
    try {
      const ta = document.createElement("textarea");
      ta.value = tokenNumber; 
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } else { 
        setCopied(false);
        alert("Copy not supported — select the token and copy manually.");
      }
    } catch (e) {
      console.error("copy fallback failed", e);
      alert("Copy failed — please copy the token manually.");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onCancel}
      contentLabel="Confirm Submit"
      shouldCloseOnOverlayClick={true}
      className="cm-modal-content"
      overlayClassName="cm-modal-overlay"
    >
      <div className="cm-card">
        {/* Header */}
        <div className="cm-header">
          <div className="cm-icon">✓</div>
          <div className="cm-title-block">
            {!tokenNumber ? (
              <h3 className="cm-title">Are you sure you want to submit?</h3>
            ) : (
              <h3 className="cm-title success">Complaint registered successfully</h3>
            )}
            <div className="cm-sub">
              {!tokenNumber
                ? "Please confirm to submit this complaint."
                : "Use the token below to check complaint status."
                }
            </div>
          </div>
        </div>

        {/* Body */}
        {!tokenNumber ? (
          <div className="cm-actions">
            <button onClick={onCancel} className="cm-btn cm-btn-ghost">No</button>
            <button onClick={onConfirm} className="cm-btn cm-btn-primary">Yes</button>
          </div>
        ) : (
          <div className="cm-success">
            <div className="cm-token-label">Token No.:</div>

            <div className="cm-token-row">
              <code className="cm-token">{tokenNumber}</code>
              <button
                ref={copyRef}
                onClick={handleCopy}
                className={`cm-copy-btn ${copied ? "copied" : ""}`}
                aria-label="Copy token number"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="cm-ok-row">
              <button
                onClick={onClose}
                className="cm-btn cm-btn-primary"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
