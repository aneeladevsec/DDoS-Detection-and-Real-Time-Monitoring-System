function updateAnomalyCount() {
    fetch('/api/anomaly-status')
        .then(response => response.json())
        .then(data => {
            const anomalyCountContainer = document.getElementById('anomaly-count-container');
            anomalyCountContainer.innerHTML = `<p>Anomalies detected: ${data.anomaly_count}</p>`;
        })
        .catch(error => {
            console.error('Error fetching anomaly count:', error);
        });
}

updateAnomalyCount();
setInterval(updateAnomalyCount, 5000); // Update every 5 seconds