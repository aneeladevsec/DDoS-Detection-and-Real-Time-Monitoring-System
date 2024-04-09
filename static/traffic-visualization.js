let socket = io('http://' + document.domain + ':' + location.port + '/traffic');
 
socket.on('connect', function() {
    console.log('Connected to the backend server');
    socket.emit('request_data');
});

socket.on('disconnect', function() {
    console.log('Disconnected from the backend server');
});

socket.on('traffic_data', function(data) {
    console.log('Received data from the backend server:', data);
});
let ctx = document.getElementById('trafficChart').getContext('2d');
let trafficChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Traffic',
            data: [],
            borderColor: 'rgba(75, 192, 192, 1)',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
        }]
    },
    options: {
        scales: {
            x: {
                type: 'time',
                time: {
                    unit: 'second',
                },
            },
            y: {
                beginAtZero: true,
            },
        },
    },
});

socket.on('traffic_data', function(data) {
    trafficChart.data.labels.push(data.time);
    trafficChart.data.datasets[0].data.push(data.value);
    trafficChart.update();
});
 
        socket.on('traffic_data', (data) => {
            updateChart(data.data);
        });

        function updateChart(data) {
            const trace = {
                x: [...Array(data.length).keys()],
                y: data,
                type: 'bar'
            };

            const layout = {
                title: 'Real-time Traffic Data',
                xaxis: {
                    title: 'Data Point'
                },
                yaxis: {
                    title: 'Value'
                }
            };

            Plotly.newPlot('chart', [trace], layout);
        }

        function requestData() {
            socket.emit('request_data');
        }

        // Request data initially
        requestData();

        // Request data periodically
        setInterval(requestData, 5000);
 
 