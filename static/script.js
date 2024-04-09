const sidebar = document.querySelector(".sidebar");
const sidebarClose = document.querySelector("#sidebar-close");
const menu = document.querySelector(".menu-content");
const menuItems = document.querySelectorAll(".submenu-item");
const subMenuTitles = document.querySelectorAll(".submenu .menu-title");

sidebarClose.addEventListener("click", () => sidebar.classList.toggle("close"));

menuItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    menu.classList.add("submenu-active");
    item.classList.add("show-submenu");
    menuItems.forEach((item2, index2) => {
      if (index !== index2) {
        item2.classList.remove("show-submenu");
      }
    });
  });
});

subMenuTitles.forEach((title) => {
  title.addEventListener("click", () => {
    menu.classList.remove("submenu-active");
  });
});
function editUser(userId) {
  // Logic to edit user
}

function deleteUser(userId) {
  // Logic to delete user
}

document.getElementById('add-user-form').addEventListener('submit', function(event) {
  event.preventDefault();
  var name = document.getElementById('name').value;
  var role = document.getElementById('role').value;
  // Logic to add user
});
// Function to fetch data from the backend and update the dashboard
function fetchData(url, callback) {
  fetch(url)
    .then(response => response.json())
    .then(data => {
      // Call the callback function with the fetched data
      callback(data);
    })
    .catch(error => {
      console.error('Error:', error);
    });
}

// Example usage: Fetch data from the backend and update the dashboard
fetchData('/api/anomaly-status', data => {
  const anomalyCount = data.anomaly_count || 0;
  const anomalyStatus = document.getElementById('anomaly-status');
  anomalyStatus.textContent = `Anomaly count: ${anomalyCount}`;
});