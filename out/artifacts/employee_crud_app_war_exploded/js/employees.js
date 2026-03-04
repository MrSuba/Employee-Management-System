let employeesData = [];
let currentPage = 1;
let itemsPerPage = 12;
let currentView = 'grid';
let deleteId = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('Employees page loaded');

    const token = localStorage.getItem('token');
    if (!token) {
        console.log('No token found, redirecting to signin');
        window.location.href = 'signin.html';
        return;
    }

    updateUserInfo();

    loadEmployees();

    setupEventListeners();
});

function setupEventListeners() {
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    if (confirmBtn) {
        confirmBtn.replaceWith(confirmBtn.cloneNode(true));
        document.getElementById('confirmDeleteBtn').addEventListener('click', deleteEmployee);
    }
}

async function loadEmployees() {
    showLoading();

    try {
        const token = localStorage.getItem('token');
        console.log('Loading employees with token:', token);

        const response = await fetch(`${API_BASE_URL}/employees`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('Response status:', response.status);

        if (response.ok) {
            employeesData = await response.json();
            console.log('Employees loaded:', employeesData);
            hideLoading();
            displayEmployees(employeesData);
            document.getElementById('employeeCount').textContent = employeesData.length;
        } else if (response.status === 401) {
            console.log('Unauthorized, logging out');
            logout();
        } else {
            const error = await response.text();
            console.error('Failed to load employees:', error);
            hideLoading();
            showToast('Failed to load employees', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Error loading employees:', error);
        showToast('Failed to load employees: ' + error.message, 'error');
    }
}

function displayEmployees(employees) {
    const container = document.getElementById('employeeContainer');
    if (!container) return;

    if (currentView === 'grid') {
        displayEmployeeGrid(container, employees);
    } else {
        displayEmployeeList(container, employees);
    }

    updatePagination(employees.length);
}

function displayEmployeeGrid(container, employees) {
    const paginatedEmployees = paginateEmployees(employees);

    if (paginatedEmployees.length === 0) {
        container.innerHTML = '<div class="empty-state">No employees found</div>';
        return;
    }

    container.className = 'employee-grid';
    container.innerHTML = paginatedEmployees.map(employee => `
        <div class="employee-card">
            <div class="employee-avatar">
                <i class="fas fa-user-tie"></i>
            </div>
            <div class="employee-info">
                <h3>${escapeHtml(employee.name)}</h3>
                <div class="employee-position">${escapeHtml(employee.position)}</div>
                <div class="employee-details">
                    <span class="detail-item">
                        <i class="fas fa-building"></i> ${escapeHtml(employee.department)}
                    </span>
                    <span class="detail-item">
                        <i class="fas fa-calendar"></i> ${formatDate(employee.hireDate)}
                    </span>
                    <span class="detail-item">
                       <i class="fa-solid fa-money-bill-wave"></i> ${formatSalary(employee.salary)}
                    </span>
                </div>
            </div>
            <div class="employee-actions">
                <button class="card-btn edit-btn" onclick='openEditModal(${JSON.stringify(employee).replace(/'/g, "\\'")})'>
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="card-btn delete-btn" onclick="confirmDelete(${employee.id}, '${escapeHtml(employee.name)}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function displayEmployeeList(container, employees) {
    const paginatedEmployees = paginateEmployees(employees);

    if (paginatedEmployees.length === 0) {
        container.innerHTML = '<div class="empty-state">No employees found</div>';
        return;
    }

    container.className = 'employee-list-view';
    container.innerHTML = `
        <div class="employee-list-header">
            <div class="list-info">
                <span>Employee</span>
                <span>Position</span>
                <span>Department</span>
                <span>Hire Date</span>
                <span>Salary</span>
            </div>
        </div>
        ${paginatedEmployees.map(employee => `
            <div class="employee-list-item">
                <div class="list-avatar">
                    <i class="fas fa-user-tie"></i>
                </div>
                <div class="list-info">
                    <div class="list-info-item">
                        <span class="list-label">Name</span>
                        <span class="list-value">${escapeHtml(employee.name)}</span>
                    </div>
                    <div class="list-info-item">
                        <span class="list-label">Position</span>
                        <span class="list-value">${escapeHtml(employee.position)}</span>
                    </div>
                    <div class="list-info-item">
                        <span class="list-label">Department</span>
                        <span class="list-value">${escapeHtml(employee.department)}</span>
                    </div>
                    <div class="list-info-item">
                        <span class="list-label">Hire Date</span>
                        <span class="list-value">${formatDate(employee.hireDate)}</span>
                    </div>
                    <div class="list-info-item">
                        <span class="list-label">Salary</span>
                        <span class="list-value">${formatSalary(employee.salary)}</span>
                    </div>
                </div>
                <div class="list-actions">
                    <button class="action-btn edit-btn" onclick='openEditModal(${JSON.stringify(employee).replace(/'/g, "\\'")})'>
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="confirmDelete(${employee.id}, '${escapeHtml(employee.name)}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('')}
    `;
}

function paginateEmployees(employees) {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return employees.slice(start, end);
}

function updatePagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${totalPages || 1}`;

    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');

    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages || totalPages === 0;
}

function changePage(direction) {
    const totalPages = Math.ceil(employeesData.length / itemsPerPage);

    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage < totalPages) {
        currentPage++;
    } else {
        return;
    }

    displayEmployees(employeesData);
}

function toggleView(view) {
    currentView = view;

    document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');

    displayEmployees(employeesData);
}

function searchEmployees() {
    const searchTerm = document.getElementById('employeeSearch')?.value.toLowerCase();

    if (!searchTerm) {
        displayEmployees(employeesData);
        return;
    }

    const filtered = employeesData.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm) ||
        emp.position.toLowerCase().includes(searchTerm) ||
        emp.department.toLowerCase().includes(searchTerm)
    );

    displayEmployees(filtered);
}

function filterEmployees() {
    const department = document.getElementById('filterDepartment')?.value;
    const sortBy = document.getElementById('sortBy')?.value;

    let filtered = [...employeesData];

    if (department) {
        filtered = filtered.filter(emp => emp.department === department);
    }

    filtered.sort((a, b) => {
        if (sortBy === 'name') {
            return a.name.localeCompare(b.name);
        } else if (sortBy === 'salary') {
            return b.salary - a.salary;
        } else if (sortBy === 'date') {
            return new Date(b.hireDate) - new Date(a.hireDate);
        }
    });

    displayEmployees(filtered);
}

function exportEmployees() {
    const csv = convertToCSV(employeesData);
    downloadCSV(csv, 'employees.csv');
    showToast('Employees exported successfully!', 'success');
}

function convertToCSV(employees) {
    const headers = ['Name', 'Position', 'Department', 'Hire Date', 'Salary'];
    const rows = employees.map(emp => [
        emp.name,
        emp.position,
        emp.department,
        new Date(emp.hireDate).toLocaleDateString(),
        emp.salary
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    return csvContent;
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
}

function openAddEmployeeModal() {
    document.getElementById('addEmployeeModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeAddModal() {
    document.getElementById('addEmployeeModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

async function addEmployee(event) {
    event.preventDefault();

    const employee = {
        name: document.getElementById('name').value,
        position: document.getElementById('position').value,
        department: document.getElementById('department').value,
        hireDate: document.getElementById('hireDate').value,
        salary: parseFloat(document.getElementById('salary').value)
    };

    if (!employee.name || !employee.position || !employee.department || !employee.hireDate || !employee.salary) {
        showToast('Please fill in all fields', 'warning');
        return;
    }

    if (employee.salary <= 0) {
        showToast('Salary must be greater than 0', 'warning');
        return;
    }

    showLoading();

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/employees`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(employee)
        });

        hideLoading();

        if (response.ok) {
            closeAddModal();
            await loadEmployees();
            document.getElementById('employeeForm').reset();
            showToast('Employee added successfully!', 'success');
        } else {
            const error = await response.json();
            showToast(error.error || 'Failed to add employee', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Error adding employee:', error);
        showToast('Failed to add employee', 'error');
    }
}

function openEditModal(employee) {
    document.getElementById('editId').value = employee.id;
    document.getElementById('editName').value = employee.name;
    document.getElementById('editPosition').value = employee.position;
    document.getElementById('editDepartment').value = employee.department;

    // Format date for input
    const hireDate = new Date(employee.hireDate);
    const formattedDate = hireDate.toISOString().split('T')[0];
    document.getElementById('editHireDate').value = formattedDate;

    document.getElementById('editSalary').value = employee.salary;

    document.getElementById('editModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

async function updateEmployee(event) {
    event.preventDefault();

    const id = document.getElementById('editId').value;
    const employee = {
        name: document.getElementById('editName').value,
        position: document.getElementById('editPosition').value,
        department: document.getElementById('editDepartment').value,
        hireDate: document.getElementById('editHireDate').value,
        salary: parseFloat(document.getElementById('editSalary').value)
    };

    showLoading();

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(employee)
        });

        hideLoading();

        if (response.ok) {
            closeEditModal();
            await loadEmployees();
            showToast('Employee updated successfully!', 'success');
        } else {
            const error = await response.json();
            showToast(error.error || 'Failed to update employee', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Error updating employee:', error);
        showToast('Failed to update employee', 'error');
    }
}

function confirmDelete(id, name) {
    console.log('Confirm delete called for ID:', id);
    deleteId = id;

    const modalBody = document.querySelector('#deleteModal .modal-body p');
    if (modalBody) {
        modalBody.textContent = `Are you sure you want to delete "${name}"? This action cannot be undone.`;
    }

    document.getElementById('deleteModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
    document.body.style.overflow = 'auto';
    deleteId = null;
}

async function deleteEmployee() {
    console.log('Delete function called with ID:', deleteId);

    if (!deleteId) {
        console.error('No delete ID set');
        showToast('No employee selected for deletion', 'error');
        return;
    }


    showLoading();

    try {
        const token = localStorage.getItem('token');
        console.log('Sending delete request for ID:', deleteId);

        const response = await fetch(`${API_BASE_URL}/employees/${deleteId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('Delete response status:', response.status);

        hideLoading();

        if (response.ok) {
            showToast('Employee deleted successfully', 'success');
            await loadEmployees();
        } else {
            const errorText = await response.text();
            console.error('Delete failed:', errorText);
            let errorMessage = 'Failed to delete employee';

            try {
                const errorJson = JSON.parse(errorText);
                errorMessage = errorJson.error || errorMessage;
            } catch (e) {
                // Not JSON, use text
            }

            showToast(errorMessage, 'error');
        }
        closeDeleteModal();
    } catch (error) {
        hideLoading();
        console.error('Error deleting employee:', error);
        showToast('Failed to delete employee: ' + error.message, 'error');
    } finally {
        deleteId = null;
    }
}

window.onclick = function(event) {
    const modals = ['editModal', 'addEmployeeModal', 'deleteModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (event.target == modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            if (modalId === 'deleteModal') {
                deleteId = null;
            }
        }
    });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatSalary(salary) {
    if (!salary) return 'LKR0';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(salary);
}