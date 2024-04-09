const socket = io.connect('http://' + document.domain + ':' + location.port + '/traffic');

socket.on('connect', function() {
    console.log('Connected to the backend server');
    socket.emit('request_data');
});

socket.on('disconnect', function() {
    console.log('Disconnected from the backend server');
});

socket.on('traffic_data', function(data) {
    console.log('Received data from the backend server:', data);
    displayTrafficData(data);
});

function displayTrafficData(data) {
    const trafficTable = document.getElementById('traffic-table').getElementsByTagName('tbody')[0];
    trafficTable.innerHTML = '';

    data.source_ips.forEach((sourceIP, index) => {
        const destinationIP = data.destination_ips[index];
        const protocol = data.protocols[index];

        const row = trafficTable.insertRow();
        const sourceCell = row.insertCell();
        const destinationCell = row.insertCell();
        const protocolCell = row.insertCell();

        sourceCell.textContent = sourceIP;
        destinationCell.textContent = destinationIP;
        protocolCell.textContent = protocol;
    });
}

// Fetch traffic data every 10 seconds
setInterval(function() {
    fetch('/traffic-data')
        .then(response => response.json())
        .then(data => {
            displayTrafficData(data);
        })
        .catch(error => {
            console.error('Error:', error);
        });
}, 10000);