const notificationsContainer = document.getElementById('notifications-container');

function addNotification(data) {
    const notification = document.createElement('div');
    notification.classList.add('notification');

    const notificationContent = document.createElement('div');
    notificationContent.classList.add('notification-content');

    const notificationTitle = document.createElement('h3');
    notificationTitle.textContent = data.title;
    notificationContent.appendChild(notificationTitle);

    const notificationMessage = document.createElement('p');
    notificationMessage.textContent = data.message;
    notificationContent.appendChild(notificationMessage);

    notification.appendChild(notificationContent);

    if (data.actions) {
        const notificationActions = document.createElement('div');
        notificationActions.classList.add('notification-actions');

        data.actions.forEach(action => {
            const actionLink = document.createElement('a');
            actionLink.textContent = action.text;
            actionLink.href = action.href;
            notificationActions.appendChild(actionLink);
        });

        notification.appendChild(notificationActions);
    }

    notificationsContainer.appendChild(notification);
}

// Replace this URL with the real-time database reference
const databaseURL = 'https://your-firebase-database.firebaseio.com/notifications';

fetch(databaseURL)
    .then(response => response.json())
    .then(data => {
        data.forEach(notificationData => {
            addNotification(notificationData);
        });
    });