document.addEventListener('DOMContentLoaded', () => {
    const userForm = document.getElementById('userForm');
    const messageDiv = document.getElementById('message');

    userForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();

        if (!username || !email) {
            messageDiv.textContent = 'Please enter both username and email.';
            return;
        }

        fetch('/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email })
        })
        .then(response => {
            if (!response.ok) throw new Error('Failed to add user');
            return response.json();
        })
        .then(user => {
            messageDiv.style.color = "green";
            messageDiv.textContent = `User "${user.username}" added successfully!`;
            userForm.reset();
        })
        .catch(error => {
            messageDiv.style.color = "red";
            messageDiv.textContent = error.message;
        });
    });
});
