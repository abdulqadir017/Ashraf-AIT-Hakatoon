// Dummy Data
const appointments = [
    {
        time: "09:00",
        period: "AM",
        patientName: "Alice Smith",
        reason: "General Checkup",
        doctorName: "Dr. Connor",
        doctorImg: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
        status: "Confirmed",
        statusClass: "status-confirmed"
    },
    {
        time: "10:30",
        period: "AM",
        patientName: "Bob Johnson",
        reason: "Dental Pain",
        doctorName: "Dr. House",
        doctorImg: "https://i.pravatar.cc/150?u=a042581f4e29026704e",
        status: "Pending",
        statusClass: "status-pending"
    },
    {
        time: "11:45",
        period: "AM",
        patientName: "Carol Williams",
        reason: "Follow-up",
        doctorName: "Dr. Connor",
        doctorImg: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
        status: "Cancelled",
        statusClass: "status-cancelled"
    },
    {
        time: "02:15",
        period: "PM",
        patientName: "David Brown",
        reason: "Vaccination",
        doctorName: "Dr. Smith",
        doctorImg: "https://i.pravatar.cc/150?u=a042581f4e29026704f",
        status: "Confirmed",
        statusClass: "status-confirmed"
    }
];

const recentPatients = [
    {
        name: "Emma Davis",
        visit: "Today, 08:30 AM",
        img: "https://i.pravatar.cc/150?u=a042581f4e29026704a"
    },
    {
        name: "James Wilson",
        visit: "Yesterday",
        img: "https://i.pravatar.cc/150?u=a042581f4e29026704b"
    },
    {
        name: "Olivia Taylor",
        visit: "Oct 24, 2023",
        img: "https://i.pravatar.cc/150?u=a042581f4e29026704c"
    }
];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Toggling
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;
    const themeIcon = themeToggleBtn.querySelector('i');
    const themeText = themeToggleBtn.querySelector('span');

    // Check saved theme
    const savedTheme = localStorage.getItem('medcare-theme') || 'light-theme';
    body.className = savedTheme;
    updateThemeUI(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('light-theme')) {
            body.className = 'dark-theme';
            localStorage.setItem('medcare-theme', 'dark-theme');
            updateThemeUI('dark-theme');
        } else {
            body.className = 'light-theme';
            localStorage.setItem('medcare-theme', 'light-theme');
            updateThemeUI('light-theme');
        }
    });

    function updateThemeUI(theme) {
        if (theme === 'dark-theme') {
            themeIcon.className = 'fa-solid fa-sun';
            themeText.textContent = 'Light Mode';
        } else {
            themeIcon.className = 'fa-solid fa-moon';
            themeText.textContent = 'Dark Mode';
        }

        // Re-render chart to match theme colors if it exists
        if (window.revenueChartInstance) {
            updateChartTheme();
        }
    }

    // 2. Navigation Logic
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view-content');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active to clicked nav item
            item.classList.add('active');

            // Hide all views
            views.forEach(view => view.classList.remove('active'));

            // Show target view
            const targetId = item.getAttribute('data-target') + '-view';
            const targetView = document.getElementById(targetId);
            if (targetView) {
                targetView.classList.add('active');
            } else {
                // Fallback for unimplemented views
                console.log(`View ${targetId} not implemented yet.`);
            }

            // Close sidebar on mobile after navigation
            if (window.innerWidth <= 1024) {
                document.querySelector('.sidebar').classList.remove('active');
            }
        });
    });

    // 3. Mobile Sidebar Toggle
    const menuBtn = document.querySelector('.menu-btn');
    const closeSidebarBtn = document.querySelector('.close-sidebar-btn');
    const sidebar = document.querySelector('.sidebar');

    if (menuBtn) {
        menuBtn.addEventListener('click', () => sidebar.classList.add('active'));
    }

    if (closeSidebarBtn) {
        closeSidebarBtn.addEventListener('click', () => sidebar.classList.remove('active'));
    }

    // 4. Populate Dummy Data
    populateAppointments();
    populateRecentPatients();

    // 5. Initialize Chart.js
    initChart();
});

function populateAppointments() {
    const listContainer = document.querySelector('.appointments-list');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    appointments.forEach(appt => {
        const itemHtml = `
            <div class="appointment-item">
                <div class="appt-info">
                    <div class="appt-time">
                        <span class="time">${appt.time}</span>
                        <span class="period">${appt.period}</span>
                    </div>
                    <div class="patient-brief">
                        <span class="name">${appt.patientName}</span>
                        <span class="reason">${appt.reason}</span>
                    </div>
                </div>
                <div class="appt-doctor">
                    <img src="${appt.doctorImg}" alt="${appt.doctorName}">
                    <span>${appt.doctorName}</span>
                </div>
                <div class="appt-status ${appt.statusClass}">${appt.status}</div>
                <button class="btn btn-secondary" style="padding: 0.4rem; border-radius: 50%;">
                    <i class="fa-solid fa-ellipsis-vertical"></i>
                </button>
            </div>
        `;
        listContainer.insertAdjacentHTML('beforeend', itemHtml);
    });
}

function populateRecentPatients() {
    const listContainer = document.querySelector('.recent-patients-list');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    recentPatients.forEach(patient => {
        const itemHtml = `
            <div class="recent-patient-item">
                <img src="${patient.img}" alt="${patient.name}">
                <div class="rp-info">
                    <span class="rp-name">${patient.name}</span>
                    <span class="rp-visit">${patient.visit}</span>
                </div>
                <button class="btn btn-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;">
                    View
                </button>
            </div>
        `;
        listContainer.insertAdjacentHTML('beforeend', itemHtml);
    });
}

function initChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;

    const isDark = document.body.classList.contains('dark-theme');
    const textColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.6)';

    // Define gradient
    const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(79, 70, 229, 0.5)'); // primary color with opacity
    gradient.addColorStop(1, 'rgba(79, 70, 229, 0.0)');

    const config = {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Revenue ($)',
                data: [1200, 1900, 1500, 2200, 1800, 2800, 3420],
                borderColor: '#4F46E5', // primary color
                backgroundColor: gradient,
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#4F46E5',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4 // curve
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
                    backgroundColor: isDark ? '#1E293B' : '#fff',
                    titleColor: isDark ? '#F8FAFC' : '#0F172A',
                    bodyColor: isDark ? '#94A3B8' : '#64748B',
                    borderColor: isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.6)',
                    borderWidth: 1,
                    padding: 10,
                    boxPadding: 4,
                    usePointStyle: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: gridColor,
                        drawBorder: false
                    },
                    ticks: {
                        color: textColor,
                        callback: function (value) {
                            return '$' + value;
                        }
                    }
                },
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        color: textColor
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index',
            },
        }
    };

    window.revenueChartInstance = new Chart(ctx, config);
}

function updateChartTheme() {
    if (!window.revenueChartInstance) return;

    const isDark = document.body.classList.contains('dark-theme');
    const textColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.6)';

    window.revenueChartInstance.options.scales.x.ticks.color = textColor;
    window.revenueChartInstance.options.scales.y.ticks.color = textColor;
    window.revenueChartInstance.options.scales.y.grid.color = gridColor;

    // Update Tooltip background depending on theme
    window.revenueChartInstance.options.plugins.tooltip.backgroundColor = isDark ? '#1E293B' : '#fff';
    window.revenueChartInstance.options.plugins.tooltip.titleColor = isDark ? '#F8FAFC' : '#0F172A';
    window.revenueChartInstance.options.plugins.tooltip.bodyColor = isDark ? '#94A3B8' : '#64748B';
    window.revenueChartInstance.options.plugins.tooltip.borderColor = isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.6)';

    window.revenueChartInstance.update();
}
