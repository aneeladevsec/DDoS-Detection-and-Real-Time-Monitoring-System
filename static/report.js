const showReportBtn = document.getElementById('show-report-btn');
const modal = document.getElementById('report-modal');
const reportContainer = document.getElementById('report-container');

showReportBtn.addEventListener('click', () => {
  fetch('/attack-report')
    .then(response => response.text())
    .then(data => {
      reportContainer.innerHTML = data;
      modal.style.display = 'block';
    })
    .catch(error => {
      console.error('Error:', error);
    });
});

const generatePdfBtn = document.getElementById('generate-pdf-btn');

generatePdfBtn.addEventListener('click', () => {
  fetch('/generate-pdf')
    .then(response => response.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pdf_report.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    })
    .catch(error => {
      console.error('Error:', error);
    });
});

const socket = io.connect('http://localhost:5000'); // Replace with your server URL

socket.on('alert', (data) => {
    const alertContainer = document.getElementById('alerts');
    const alertElement = document.createElement('div');
    alertElement.textContent = data.message;
    alertContainer.appendChild(alertElement);
});

// Function to fetch and display the DDoS attack report as an HTML table
function showDDoSReport() {
  fetch('/attack-report')
    .then(response => response.text())
    .then(data => {
      reportContainer.innerHTML = data;
      modal.style.display = 'block';
    })
    .catch(error => {
      console.error('Error:', error);
    });
}

// Function to generate and download the PDF report
function generatePDFReport() {
  fetch('/generate-pdf')
    .then(response => response.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pdf_report.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    })
    .catch(error => {
      console.error('Error:', error);
    });
}