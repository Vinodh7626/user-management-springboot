document.addEventListener('DOMContentLoaded', () => {
    fetch('/users?size=1')
        .then(response => response.json())
        .then(data => {
            const totalUsers = data.totalElements;
            document.getElementById('totalUsers').textContent = totalUsers;
        })
        .catch(() => {
            document.getElementById('totalUsers').textContent = 'Failed to load user count';
        });
});
