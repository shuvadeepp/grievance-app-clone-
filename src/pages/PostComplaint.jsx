import "./css/PostComplaint.css";
import * as Yup from "yup";
import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { JSONDB } from "../config/constants";
import { setOrganization } from "../store/organizationSlice";
import { MODE } from "../DB/Mode.js";
import { WARDS } from "../DB/Wards.js";
import { ZONES } from "../DB/Zones.js"; 
import { CATEGORY } from "../DB/Categories.js";
import toast, { Toaster } from "react-hot-toast";
import { GoogleMap } from "../components/GoogleMap"; 
import { SUBCATEGORY } from "../DB/Subcategories.js";
import { COMPLAINT_TYPE } from "../DB/ComplaintType.js";
import { Formik, Form, Field, ErrorMessage } from "formik";
import axios from "axios"; 
import ConfirmModal from "../components/ConfirmModal";
import Loader from '../components/Loader';

/* =================================CODE======================================== */
  
const requiredFieldStyle = {
  color: "red",
};

const Validation = Yup.object({
  name: Yup.string().required("Name can not be left blank"),
  mobile: Yup.string()
    .required("Mobile can not be left blank")
    .test("is-10-digits", "Mobile number must be 10 digits", value => {
      return value && value.length === 10;
    }),
  email: Yup.string()
    .email("Enter can not be left blank")
    .notRequired(),
  mode: Yup.string().required("Please select a mode"),
  complaint_type: Yup.string().required("Please select complaint type"),
  category: Yup.string().required("Please select a category"),
  subcategory: Yup.string().notRequired(),
  file: Yup.mixed()
    .test("fileSize", "File size should be less than 1MB", value => {
      if (!value) return true;
      return value.size <= 1024 * 1024;
    })
    .test("fileType", "Only PDF files are allowed", value => {
      if (!value) return true;
      return value.type === "application/pdf";
    })
    .notRequired(),
  desc: Yup.string().max(500, "Description must be at most 500 characters"),
  locality: Yup.string().notRequired(),
  address: Yup.string().notRequired(),
  selPlots: Yup.string().notRequired(),
  selSector: Yup.string().notRequired(),
});

export default function PostComplaint() {
  
  const selectedOrgId = useSelector((state) => state.organization.OrgIds);
  // console.log(selectedOrgId);
  const [displayedErrors, setDisplayedErrors] = useState(new Set());

  const handleValidationError = (errors) => {
    const firstErrorKey = Object.keys(errors)[0]; 
    if (firstErrorKey && !displayedErrors.has(errors[firstErrorKey])) {
      toast.error(errors[firstErrorKey], {
        style: {
          fontSize: "18px",
          textAlign: "center",
          padding: "16px",
        },
        position: "top-center",
      }); 
      setDisplayedErrors((prev) => new Set(prev).add(errors[firstErrorKey]));
    }
  };

  useEffect(() => {
    return () => setDisplayedErrors(new Set());
  }, []);

  const generateToken = () => {
    const year = new Date().getFullYear();   
    const randomDigits = Math.floor(100000000 + Math.random() * 900000000); // 9-digit random number
    return `${year}${randomDigits}`;
  };

  const [detectedLocation, setDetectedLocation] = React.useState("");
  const handleLocationChange = (DragAddress) => {
    setDetectedLocation(DragAddress);  
  };

   
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [pendingSubmit, setPendingSubmit]   = useState(null);  
  const [tokenNumber, setTokenNumber]       = useState(null);
  const JSON_SERVER_HOST = JSONDB;  
  // to start json-server command: npx json-server --watch db.json --port 3000
   
  const performActualSubmit = async (values, resetForm) => {
    const tokenNo = generateToken();

    // Set org field to selected organization id (number)
    const finalData = {
      ...values,
      org: selectedOrgId || "",
      locality: detectedLocation || values.locality,
      tokenNo,
      file: values.file ? values.file.name : null,
      createdAt: new Date().toISOString(),
    };

    // console.log("Submit ::::::: ", finalData); return false;

    try { 
      const response = await axios.post(`${JSON_SERVER_HOST}/complaints`, finalData, { 
        headers: { "Content-Type": "application/json" },
        timeout: 20000,  
      }); 
      const saved = response.data;
      console.log("Saved to json-server:", saved);

      toast.success(`Complaint submitted.`, {
        style: { fontSize: "16px", padding: "12px" },
        position: "top-center",
      });

      setTokenNumber(tokenNo);
      resetForm();

      // close the confirm modal and clear pending submit
      setIsModalOpen(false);
      setPendingSubmit(null);

      // don't clear tokenNumber here — let modal/showing code use it
      return saved;
    } catch (err) {
      console.error("Error saving to json-server:", err);

      // user-friendly message
      toast.error("Failed to submit complaint. Please check server and try again.", {
        style: { fontSize: "16px", padding: "12px" },
        position: "top-center",
      });

      // only clear the token on error
      setTokenNumber(null);
      // keep the modal open so user can retry or cancel
      return null;
    }
  };

  
  const confirmSubmit = () => {
    if (pendingSubmit && pendingSubmit.values && pendingSubmit.resetForm) {
      performActualSubmit(pendingSubmit.values, pendingSubmit.resetForm).then(() => {
        setIsModalOpen(true); // Ensure modal opens after submission
      });
    }
    setPendingSubmit(null); 
  };

 
  const cancelSubmit = () => {
    setPendingSubmit(null);
    setIsModalOpen(false);
  };

  return (
    <section className="page">
      <Toaster />
      <div className="crumbs">
        Manage Grievance / <strong>Post Complaint</strong>
      </div>

      <header className="page-header">
        <h2 className="page-title">Post Complaint</h2>
        <p className="subtitle">Fill in the details below to register your complaint.</p>
      </header>

      <div className="card">
        <h3 className="section-title">Basic Details</h3>
 
        <Formik
          initialValues={{
            name: "",
            mobile: "",
            email: "",
            mode: "",
            complaint_type: "",
            category: "",
            subcategory: "",
            file: null,
            desc: "",
            locality: "",
            selLandmark: "",
            selPlots: "",
            selSector: "",
            org: selectedOrgId || "",
            appStatus: "1",
          }}
          validationSchema={Validation} 
          onSubmit={(values, { resetForm }) => { 
            setPendingSubmit({ values, resetForm });
            setIsModalOpen(true);
          }}
          validateOnChange={false}
          validateOnBlur={false}
          validateOnSubmit={true}
          validate={(values) => {
            const errors = {};
            if (!values.name) {
              errors.name = "Name cannot be left blank";
            } else if (!values.mobile) {
              errors.mobile = "Mobile number cannot be left blank";
            } else if (values.mobile && values.mobile.length < 10) {
              errors.mobile = "Mobile number must be 10 digits";
            } else if (!values.mode) {
              errors.mode = "Mode must be selected";
            } else if (!values.complaint_type) {
              errors.complaint_type = "Complaint Type must be selected";
            } else if (!values.category) {
              errors.category = "Category must be selected";
            } else if (!values.subcategory) {
              errors.subcategory = "Sub-Category must be selected";
            } else if (!(detectedLocation || values.locality)) {
              errors.locality = "Area / Locality can not be left blank";
            } else if (!values.selLandmark) {
              errors.selLandmark = "Address can not be left blank";
            } else if (!values.selSector) {
              errors.selSector = "Please select Ward";
            }

            // ✅ File validation (1 MB max, only PDF)
            if (values.file) {
              if (values.file.type !== "application/pdf") {
                errors.file = "Only PDF files are allowed";
              } else if (values.file.size > 1024 * 1024) {
                errors.file = "File size must be less than or equal to 1 MB";
              }
            }

            if (Object.keys(errors).length > 0) {
              handleValidationError(errors);
            }
            return errors;
          }}
        >
          {({ isSubmitting, values, setFieldValue }) => {
            // 🔹 keep formik locality in sync with detectedLocation
            if (detectedLocation && values.locality !== detectedLocation) {
              values.locality = detectedLocation;
            }

            return (
              <Form className="form">
                {/* --- Name / Mobile / Email --- */}
                <div className="grid">
                  <div className="field col-6">
                    <label htmlFor="name">
                      Name <span style={requiredFieldStyle}>*</span>
                    </label>
                    <Field id="name" name="name" type="text" placeholder="Enter name" />
                    <ErrorMessage name="name" component="strong" className="err" />
                  </div>

                  <div className="field col-3">
                    <label htmlFor="mobile">
                      Mobile No. <span style={requiredFieldStyle}>*</span>
                    </label>
                    <Field id="mobile" name="mobile" type="text" placeholder="10-digit mobile" maxLength={10}/>
                    <ErrorMessage name="mobile" component="strong" className="err" />
                  </div>

                  <div className="field col-3">
                    <label htmlFor="email">Email</label>
                    <Field id="email" name="email" type="email" placeholder="name@example.com" />
                    <ErrorMessage name="email" component="strong" className="err" />
                  </div>
                </div>

                {/* --- Mode / Complaint Type --- */}
                <div className="grid">
                  <div className="field col-4">
                    <label htmlFor="mode">
                      Mode <span style={requiredFieldStyle}>*</span>
                    </label>
                    <Field as="select" id="mode" name="mode">
                      <option value="">-- Select --</option>
                      {Object.entries(MODE).map(([key, value]) => (
                        <option key={key} value={key}>{value}</option>
                      ))}
                    </Field>
                    <ErrorMessage name="mode" component="strong" className="err" />
                  </div>

                  <div className="field col-4">
                    <label htmlFor="type">
                      Complaint Type <span style={requiredFieldStyle}>*</span>
                    </label>
                    <Field as="select" id="complaint_type" name="complaint_type">
                      <option value="">-- Select --</option> 
                      {Object.entries(COMPLAINT_TYPE).map(([key, value]) => (
                        <option key={key} value={key}>{value}</option>
                      ))}
                    </Field>
                    <ErrorMessage name="complaint_type" component="strong" className="err" />
                  </div>
                </div>

                {/* --- Category / Subcategory --- */}
                <div className="grid">
                  <div className="field col-4">
                    <label htmlFor="category">
                      Category <span style={requiredFieldStyle}>*</span>
                    </label>
                    <Field
                      as="select"
                      id="category"
                      name="category"
                      onChange={e => {
                        const selectedCategory = e.target.value;
                        setFieldValue("category", selectedCategory);
                        setFieldValue("subcategory", "");
                      }}
                    >
                      <option value="">-- Select --</option>
                      {Object.entries(CATEGORY).map(([key, value]) => (
                        <option key={key} value={key}>{value}</option>
                      ))}
                    </Field>
                    <ErrorMessage name="category" component="strong" className="err" />
                  </div>

                  <div className="field col-4">
                    <label htmlFor="subcategory">Sub Category <span style={requiredFieldStyle}>*</span></label>
                    <Field as="select" id="subcategory" name="subcategory">
                      <option value="">-- Select --</option>
                      {values.category && SUBCATEGORY[values.category] ? (
                        Object.entries(SUBCATEGORY[values.category]).map(([key, value]) => (
                          <option key={key} value={key}>{value}</option>
                        ))
                      ) : null}
                    </Field>
                    <ErrorMessage name="subcategory" component="strong" className="err" />
                  </div>
                </div>

                {/* --- File Upload --- */}
                <div className="grid">
                  <div className="field col-4">
                    <label htmlFor="file">Upload attachment</label>
                    <div className="file-wrap">
                      <input
                        id="file"
                        name="file"
                        type="file"
                        className="file-input"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.currentTarget.files?.[0] || null;
                          setFieldValue("file", file);
                        }}
                      />
                    </div>

                    {/* show uploaded file... */}
                    {values.file && (
                      <div className="file-name-display">
                        <b>Uploaded File:</b> <strong>{values.file.name}</strong>
                      </div>
                    )}

                    <div className="hint">Allowed: PDF (max 1 MB)</div>
                    <ErrorMessage name="file" component="strong" className="err" />
                  </div>
                </div>

                {/* --- Description --- */}
                <div className="grid">
                  <div className="field col-12">
                    <label htmlFor="desc">Description </label>
                    <Field
                      as="textarea"
                      id="desc"
                      name="desc"
                      maxLength={500}
                      placeholder="Write your complaint (max 500 chars)"
                      className="textarea"
                    />
                    <div className="char-count">{(values.desc || "").length}/500</div>
                    <ErrorMessage name="desc" component="strong" className="err" />
                  </div>
                </div>

                {/* --- Complaint Area --- */}
                <h3 className="section-title">Complaint Area </h3>

                <div className="grid">
                  <Field id="locality" name="locality" type="hidden" />

                  <div className="field col-6">
                    <label htmlFor="address_display">Enter your Area / Locality <span style={requiredFieldStyle}>*</span></label>
                    <input
                      id="address_display"
                      type="text"
                      value={detectedLocation}
                      readOnly
                      placeholder="Auto-filled from map"
                    />
                  </div>

                  <div className="field col-6">
                    <label htmlFor="selLandmark">Address <span style={requiredFieldStyle}>*</span></label>
                    <Field id="selLandmark" name="selLandmark" type="text" placeholder="Flat / Street / Landmark" />
                  </div>
                </div>

                <br/>
                <div className="map-container">
                  <GoogleMap onLocationChange={handleLocationChange} />
                </div>
                <br/>

                <div className="grid">
                  <div className="field col-6">
                    <label htmlFor="selPlots">Select Sub-zone</label>
                    <Field as="select" id="selPlots" name="selPlots">
                      <option value="">-- Select --</option> 
                      {ZONES.map((key, index) => (
                        <option key={index} value={key.id}>
                          {key.name} ({key.zone})
                        </option>
                      ))}
                    </Field>
                  </div>

                  <div className="field col-6">
                    <label htmlFor="selSector">Select Ward <span style={requiredFieldStyle}>*</span></label>
                    <Field as="select" id="selSector" name="selSector">
                      <option value="">-- Select Ward --</option>
                      {Object.entries(WARDS).map(([key, value]) => (
                        <option key={key} value={key}>{value}</option>
                      ))}
                    </Field>
                  </div>
                </div>

                {/* --- Actions --- */}
                <div className="actions">
                  <button className="btn btn-primary" type="submit">
                    Submit
                  </button>
                  <button className="btn btn-ghost" type="reset">
                    Reset
                  </button>
                </div>

                {/* Debug */}
                {/* <pre className="debug">{JSON.stringify(values, null, 2)}</pre> */}
              </Form>
            );
          }}
        </Formik>
      </div>
      {/* Confirmation Modal */} 
        <ConfirmModal
          isOpen={isModalOpen}
          onConfirm={confirmSubmit}
          onCancel={cancelSubmit}
          tokenNumber={tokenNumber}
          onClose={() => {
            setIsModalOpen(false);
            setTokenNumber(null);
          }}
        /> 
    </section>
  );
}
