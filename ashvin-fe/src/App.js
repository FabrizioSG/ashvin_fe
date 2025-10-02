import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_BASE = "http://127.0.0.1:8000";

function App() {
  const [files, setFiles] = useState([]);
  const [uploadResult, setUploadResult] = useState(null);
  const [documents, setDocuments] = useState([]);

  const CATEGORY_LABELS = {
    compliance_report: "Compliance Report",
    delivery_ticket: "Delivery Ticket",
    order: "Order",
    physician_notes: "Physician Notes",
    prescription: "Prescription",
    sleep_study_report: "Sleep Study Report",
    unknown: "Unknown",
  };


  // Load docs from backend
  const loadDocuments = async () => {
    try {
      const res = await fetch(`${API_BASE}/documents/`);
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error("Error fetching documents:", err);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files || files.length === 0) return;

    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));

    try {
      const res = await fetch(`${API_BASE}/classify/upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = await res.json();

      // data is an array of docs now
      setUploadResult(data);
      loadDocuments(); // refresh DB list
    } catch (err) {
      console.error("Error uploading files:", err);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        📄 Document Classifier
      </Typography>

      {/* Upload form */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Upload a PDF
        </Typography>
        <form onSubmit={handleUpload}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={8}>
              <input
                type="file"
                accept="application/pdf"
                multiple
                onChange={(e) => setFiles([...e.target.files])}
              />
            </Grid>
            <Grid item xs={4}>
              <Button
                variant="contained"
                type="submit"
                disabled={!files}
                fullWidth
              >
                Upload
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* upload recent result */}
      <Typography variant="h5" gutterBottom marginTop={5}>
        Latest Results
      </Typography>
      {uploadResult && uploadResult.map((doc) => (
        <Card key={doc.id} sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="subtitle1">
              <strong>{doc.file_name}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Category: {CATEGORY_LABELS[doc.category] || doc.category}
            </Typography>
            {doc.summary && (
              <Typography variant="body2" sx={{ fontStyle: "italic", mt: 1 }}>
                {doc.summary}
              </Typography>
            )}
          </CardContent>
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>View Detailed Analysis</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {doc.analysis || "No analysis available"}
              </ReactMarkdown>
            </AccordionDetails>
          </Accordion>
        </Card>
      ))}

      {/* Previous docs */}
      <Typography variant="h5" gutterBottom marginTop={5}>
        Previous Documents
      </Typography>
      <Grid container spacing={2}>
        {documents.map((doc) => (
          <Grid item xs={12} key={doc.id}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1">
                  <strong>{doc.file_name}</strong>
                </Typography>
                <Typography variant="subtitle1" color="text.primary">
                  Category: {CATEGORY_LABELS[doc.category] || doc.category}
                </Typography>
                {doc.summary && (
                  <Box mt={1}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                      {doc.summary}
                    </Typography>
                  </Box>
                )}
              </CardContent>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography>View Detailed Analysis</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {doc.analysis || "No analysis available"}
                  </ReactMarkdown>
                </AccordionDetails>
              </Accordion>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

export default App;
