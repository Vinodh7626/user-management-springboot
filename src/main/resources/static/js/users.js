document.addEventListener("DOMContentLoaded", () => {
  const userList = document.getElementById("userList");
  const searchInput = document.getElementById("searchInput");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const pageInfo = document.getElementById("pageInfo");
  const exportBtn = document.getElementById("exportBtn");

  let currentPage = 0;
  const pageSize = 5;
  let currentSearch = "";
  let totalPages = 1;

  // If critical elements are missing (non-admin page), do nothing
  if (!userList || !prevBtn || !nextBtn || !pageInfo) return;

  function loadUsers() {
    fetch(`/users?search=${encodeURIComponent(currentSearch)}&page=${currentPage}&size=${pageSize}`)
      .then(response => {
        if (!response.ok) throw new Error("Failed to load users");
        return response.json();
      })
      .then(data => {
        renderUsers(data.content);
        updatePagination(data);
      })
      .catch(() => {
        userList.innerHTML = `<tr><td colspan="3" class="text-center text-danger">Failed to load users.</td></tr>`;
      });
  }

  function renderUsers(users) {
    if (users.length === 0) {
      userList.innerHTML = `<tr><td colspan="3" class="text-center">No users found.</td></tr>`;
      return;
    }
    userList.innerHTML = "";

    users.forEach(user => {
      const tr = document.createElement("tr");

      const usernameTd = document.createElement("td");
      usernameTd.textContent = user.username;
      tr.appendChild(usernameTd);

      const emailTd = document.createElement("td");
      emailTd.textContent = user.email;
      tr.appendChild(emailTd);

      const actionsTd = document.createElement("td");

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.className = "btn btn-sm btn-primary me-2";
      editBtn.addEventListener("click", () => editUser(user, usernameTd, emailTd));
      actionsTd.appendChild(editBtn);

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "btn btn-sm btn-danger";
      deleteBtn.addEventListener("click", () => deleteUser(user.id));
      actionsTd.appendChild(deleteBtn);

      tr.appendChild(actionsTd);
      userList.appendChild(tr);
    });
  }

  function editUser(user, usernameTd, emailTd) {
    usernameTd.innerHTML = `<input type="text" class="form-control form-control-sm" value="${user.username}" />`;
    emailTd.innerHTML = `<input type="email" class="form-control form-control-sm" value="${user.email}" />`;

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save";
    saveBtn.className = "btn btn-sm btn-success me-2";

    saveBtn.onclick = () => {
      const newUsername = usernameTd.querySelector("input").value.trim();
      const newEmail = emailTd.querySelector("input").value.trim();

      if (!newUsername || !newEmail) {
        alert("Both username and email are required.");
        return;
      }

      fetch(`/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername, email: newEmail }),
      })
        .then(resp => {
          if (!resp.ok) throw new Error("Failed to update user");
          return resp.json();
        })
        .then(updatedUser => {
          usernameTd.textContent = updatedUser.username;
          emailTd.textContent = updatedUser.email;
          loadUsers();
        })
        .catch(e => alert(e.message));
    };

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.className = "btn btn-sm btn-secondary";

    cancelBtn.onclick = () => {
      usernameTd.textContent = user.username;
      emailTd.textContent = user.email;
    };

    const actionsTd = usernameTd.nextElementSibling.nextElementSibling;
    actionsTd.innerHTML = "";
    actionsTd.appendChild(saveBtn);
    actionsTd.appendChild(cancelBtn);
  }

  function deleteUser(id) {
    const confirmed = confirm("Are you sure you want to delete this user?");
    if (!confirmed) return;

    fetch(`/users/${id}`, { method: "DELETE" })
      .then(resp => {
        if (!resp.ok) throw new Error("Failed to delete user");
        loadUsers();
      })
      .catch(e => alert(e.message));
  }

  function updatePagination(data) {
    currentPage = data.number;
    totalPages = data.totalPages;
    const totalElements = data.totalElements;
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage >= totalPages - 1;
    pageInfo.textContent = `Page ${currentPage + 1} of ${totalPages} | Total Users: ${totalElements}`;
  }

  searchInput?.addEventListener("input", () => {
    currentSearch = searchInput.value.trim();
    currentPage = 0;
    loadUsers();
  });

  prevBtn.addEventListener("click", () => {
    if (currentPage > 0) {
      currentPage--;
      loadUsers();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentPage < totalPages - 1) {
      currentPage++;
      loadUsers();
    }
  });

  exportBtn?.addEventListener("click", () => {
    window.location.href = "/users/export";
  });

  loadUsers();
});
