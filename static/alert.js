const alertContainer = document.getElementById('alert-container');

function fetchAlerts() {
  fetch('/alert')
    .then(response => response.json())
    .then(data => {
      const message = data.message;
      displayAlert(message);
    })
    .catch(error => {
      console.error('Error:', error);
    });
}

function displayAlert(message) {
  const alertElement = document.createElement('div');
  alertElement.classList.add('alert');
  alertElement.textContent = message;
  alertContainer.appendChild(alertElement);
}
// Call the fetchAlert function to retrieve the alert message
fetchAlerts();
// Fetch alerts every 5 seconds
setInterval(fetchAlerts, 5000);

const socket = io.connect(location.protocol + '//' + document.domain + ':' + location.port);

socket.on('alert', (alert_data) => {
  const message = alert_data.message;
  displayAlert(message);
});

// Function to fetch and display the DDoS attack report as an HTML table
function showDDoSReport() {
  fetch('/attack-report-html')
    .then(response => response.text())
    .then(data => {
      const reportContainer = document.getElementById('report-container');
      reportContainer.innerHTML = data;
    })
    .catch(error => {
      console.error('Error:', error);
    });
}