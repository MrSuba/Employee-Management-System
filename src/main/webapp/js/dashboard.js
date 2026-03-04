let deptChart, salaryChart;

document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'signin.html';
        return;
    }

    updateUserInfo();

    loadDashboardData();
    setupCharts();
});

async function loadDashboardData() {
    showLoading();

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/employees`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const employees = await response.json();
            hideLoading();
            updateDashboardStats(employees);
            updateRecentEmployees(employees);
            updateCharts(employees);
            document.getElementById('employeeCount').textContent = employees.length;
        } else if (response.status === 401) {
            logout();
        } else {
            hideLoading();
            showToast('Failed to load dashboard data', 'error');
        }
    } catch (error) {
        hideLoading();
        console.error('Error loading dashboard:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

function updateDashboardStats(employees) {
    document.getElementById('totalEmployees').textContent = employees.length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newHires = employees.filter(emp =>
        new Date(emp.hireDate) >= thirtyDaysAgo
    ).length;

    document.getElementById('newHires').textContent = newHires;

    if (employees.length > 0) {
        const avgSalary = employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length;
        document.getElementById('avgSalary').textContent = formatSalary(avgSalary);
    }

    const departments = new Set(employees.map(emp => emp.department));
    document.getElementById('totalDepts').textContent = departments.size;
}

function updateRecentEmployees(employees) {
    const recent = [...employees]
        .sort((a, b) => new Date(b.hireDate) - new Date(a.hireDate))
        .slice(0, 5);

    const container = document.getElementById('recentEmployees');

    if (recent.length === 0) {
        container.innerHTML = '<p class="empty-message">No recent hires</p>';
        return;
    }

    container.innerHTML = recent.map(emp => `
        <div class="recent-employee-item">
            <div class="recent-avatar">
                <i class="fas fa-user-circle"></i>
            </div>
            <div class="recent-info">
                <h4>${escapeHtml(emp.name)}</h4>
                <p>${escapeHtml(emp.position)} • ${escapeHtml(emp.department)}</p>
            </div>
            <div class="recent-date">
                ${formatDate(emp.hireDate)}
            </div>
        </div>
    `).join('');
}

function setupCharts() {
    // Department Chart
    const deptCtx = document.getElementById('deptChart')?.getContext('2d');
    if (deptCtx) {
        deptChart = new Chart(deptCtx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#2563eb',
                        '#7c3aed',
                        '#ec4899',
                        '#f59e0b',
                        '#10b981'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    const salaryCtx = document.getElementById('salaryChart')?.getContext('2d');
    if (salaryCtx) {
        salaryChart = new Chart(salaryCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Average Salary',
                    data: [0, 0, 0, 0, 0, 0],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return 'Average: ' + formatSalary(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'LKR' + value;
                            }
                        }
                    }
                }
            }
        });
    }
}

function updateCharts(employees) {
    if (!deptChart || !salaryChart || !employees) return;

    // Update department chart
    const deptCounts = {};
    employees.forEach(emp => {
        deptCounts[emp.department] = (deptCounts[emp.department] || 0) + 1;
    });

    deptChart.data.labels = Object.keys(deptCounts);
    deptChart.data.datasets[0].data = Object.values(deptCounts);
    deptChart.update();

    if (employees.length > 0) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const salaryData = months.map((month, index) => {
            const avgSalary = employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length;
            const variance = avgSalary * 0.1;
            return avgSalary + (Math.sin(index) * variance);
        });

        salaryChart.data.datasets[0].data = salaryData;
        salaryChart.update();
    }
}
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatSalary(salary) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(salary);
}