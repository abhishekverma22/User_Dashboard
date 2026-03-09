const rowsPerPage = 10; // This sets how many rows appear in the table per page.

let users = []; // Stores the original full dataset (500 users).
let filteredData = []; // Stores filtered/sorted/search results.

let currentPage = 1;  //Tracks which page is currently visible

let sortColumn = null;  //Used for table sorting.
let sortDirection = "asc";  //Used for table sorting.


// Used for filters and search.
let searchTerm = "";
let roleFilter = "";
let statusFilter = "";

//  Generate Fake Data

for (let i = 1; i <= 500; i++) {
  users.push({
    id: i,
    name: "User " + i,
    email: "user" + i + "@mail.com",
    role: i % 3 === 0 ? "Admin" : "User",
    status: i % 2 === 0 ? "Active" : "Inactive",
    joinedAt: "2023-01-" + ((i % 28) + 1),
  });
}

filteredData = [...users];

//  Render Table
function renderTable() {
  const start = (currentPage - 1) * rowsPerPage;
  const paginated = filteredData.slice(start, start + rowsPerPage);

  const tbody = document.getElementById("tableBody");

  tbody.innerHTML = paginated
    .map(
      (user) => `
    <tr>
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.role}</td>
      <td>${user.status}</td>
      <td>${user.joinedAt}</td>
    </tr>
  `,
    )
    .join("");

  renderPagination();
}

//  Pagination
function renderPagination() {
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const container = document.getElementById("pagination");

  container.innerHTML = "";

  const prev = document.createElement("button");
  prev.innerText = "Prev";
  prev.disabled = currentPage === 1;
  prev.onclick = () => {
    currentPage--;
    renderTable();
  };

  container.appendChild(prev);

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.innerText = i;

    if (i === currentPage) btn.disabled = true;

    btn.onclick = () => {
      currentPage = i;
      renderTable();
    };

    container.appendChild(btn);
  }

  const next = document.createElement("button");
  next.innerText = "Next";
  next.disabled = currentPage === totalPages;

  next.onclick = () => {
    currentPage++;
    renderTable();
  };

  container.appendChild(next);
}

//  Filtering + Search

function applyFilters() {
  filteredData = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm);

    const matchesRole = !roleFilter || user.role === roleFilter;

    const matchesStatus = !statusFilter || user.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  applySort();

  currentPage = 1;
  renderTable();
}

//  Sorting

function applySort() {
  if (!sortColumn) return;

  filteredData.sort((a, b) => {
    let valA = a[sortColumn];
    let valB = b[sortColumn];

    if (valA < valB) return sortDirection === "asc" ? -1 : 1;
    if (valA > valB) return sortDirection === "asc" ? 1 : -1;

    return 0;
  });
}

//  Column Header Click

document.querySelectorAll("th").forEach((th) => {
  th.addEventListener("click", () => {
    const column = th.dataset.column;

    if (sortColumn === column) {
      sortDirection = sortDirection === "asc" ? "desc" : "asc";
    } else {
      sortColumn = column;
      sortDirection = "asc";
    }

    applySort();
    renderTable();
  });
});

//  Debounce

function debounce(fn, delay) {
  let timer;

  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

//  Search Input

const searchInput = document.getElementById("search");

searchInput.addEventListener(
  "input",
  debounce((e) => {
    searchTerm = e.target.value.toLowerCase();

    applyFilters();
  }, 300),
);

/* -------------------------
   Filters
--------------------------*/

document.getElementById("roleFilter").addEventListener("change", (e) => {
  roleFilter = e.target.value;
  applyFilters();
});

document.getElementById("statusFilter").addEventListener("change", (e) => {
  statusFilter = e.target.value;
  applyFilters();
});

/* -------------------------
   Init
--------------------------*/

renderTable();
