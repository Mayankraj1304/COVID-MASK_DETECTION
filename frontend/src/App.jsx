import React, { useState } from "react";
import { Client, handle_file } from "@gradio/client";
import "./App.css";

const MaskDetector = () => {
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Handle local image file picker
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setError("");
    }
  };

  // Submit the selected image to your Hugging Face space endpoint
  const analyzeImage = async () => {
    if (!image) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      // 1. Establish connection to your Space
      const app = await Client.connect("mayank123raj/MASK_DETECTION");

      // 2. Prepare file blob structure for web socket transit
      const blobFile = handle_file(image);

      // 3. Request classification via /predict route endpoint
      const response = await app.predict("//predict", [blobFile]);

      if (response && response.data && response.data[0]) {
        // Extract the prediction object mapping {"Prediction": "...", "Confidence": "..."}
        setResult(response.data[0]);
      } else {
        throw new Error("Invalid response structural signature.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to process prediction. Please verify your Space is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mask-app-container">
      <div className="mask-card">
        <header className="mask-header">
          <h1>AI Face Mask Detector</h1>
          <p>Upload a clear photo to analyze mask presence instantly</p>
        </header>

        <div className="mask-body">
          {/* File Upload / Preview Area */}
          <div 
            className={`upload-zone ${previewUrl ? "has-preview" : ""}`}
            onClick={() => document.getElementById("file-picker").click()}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="image-preview" />
            ) : (
              <div className="upload-placeholder">
                <svg viewBox="0 0 24 24" className="upload-icon">
                  <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/>
                </svg>
                <span>Click to drop or choose file</span>
              </div>
            )}
            <input 
              type="file" 
              id="file-picker" 
              accept="image/*" 
              onChange={handleImageChange} 
              hidden 
            />
          </div>

          {/* Predict Action Button */}
          <button 
            className="action-btn"
            disabled={!image || loading}
            onClick={analyzeImage}
          >
            {loading ? <span className="spinner"></span> : "Scan Image"}
          </button>

          {/* Display Runtime Errors */}
          {error && <div className="error-message">{error}</div>}

          {/* Display Results */}
          {result && (
            <div className={`result-box ${result.Prediction.toLowerCase().replace(/\s+/g, '-')}`}>
              <h3>Analysis Result</h3>
              <div className="result-row">
                <span className="label">Status:</span>
                <span className="value status-text">{result.Prediction}</span>
              </div>
              <div className="result-row">
                <span className="label">Confidence:</span>
                <span className="value">{result.Confidence}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MaskDetector;