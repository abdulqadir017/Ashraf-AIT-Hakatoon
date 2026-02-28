/**
 * Medical Management System - Core Application Logic
 * Manipulates the DOM to render views based on LocalStorage Data.
 */

const App = {
    currentUser: null,

    init: function () {
        Auth.protectRoute();
        this.currentUser = Auth.getCurrentUser();

        // Setup the Shell (user name, role, permissions)
        this.setupShell();

        // Setup Navigation routing
        this.setupNavigation();

        // Refresh Data
        this.refreshAllData();

        // Setup Search Feature
        document.getElementById('search-patient')?.addEventListener('input', (e) => this.filterPatients(e.target.value));
    },

    setupShell: function () {
        // Set document attribute for role-based CSS
        document.body.setAttribute('data-role', this.currentUser.role);

        // Set User info in header
        document.getElementById('header-user-name').textContent = this.currentUser.name;
        document.getElementById('header-user-role').textContent = this.currentUser.role;

        // Display Admin-only dashboard cards explicitly
        if (this.currentUser.role === 'Admin') {
            document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('d-none'));
        }

        // Logout Event
        document.getElementById('logout-btn').addEventListener('click', () => Auth.logout());

        // Mobile Menu
        document.getElementById('mobile-toggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('mobile-open');
        });
    },

    setupNavigation: function () {
        const links = document.querySelectorAll('.sidebar-nav .nav-link');
        const views = document.querySelectorAll('.view-section');

        links.forEach(link => {
            link.addEventListener('click', (e) => {
                // Remove actives
                links.forEach(l => l.classList.remove('active'));
                views.forEach(v => v.classList.remove('active'));

                // Add active
                link.classList.add('active');
                const targetView = link.getAttribute('data-view');
                document.getElementById(`${targetView}-view`).classList.add('active');

                // Close mobile sidebar
                document.getElementById('sidebar').classList.remove('mobile-open');

                // Refresh data if changing views to ensure fresh sync
                this.refreshAllData();
            });
        });
    },

    refreshAllData: function () {
        this.renderDashboard();
        this.renderPatients();
        this.renderDoctors();
        this.renderAppointments();
        this.renderBilling();
    },

    // --- Dashboard ---
    renderDashboard: function () {
        const patients = DB.getPatients();
        const doctors = DB.getDoctors();
        const appts = DB.getAppointments();
        const invoices = DB.getInvoices();

        document.getElementById('stat-patients').textContent = patients.length;
        document.getElementById('stat-doctors').textContent = doctors.length;
        document.getElementById('stat-appointments').textContent = appts.length;

        if (this.currentUser.role === 'Admin') {
            const revenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
            document.getElementById('stat-revenue').textContent = `$${revenue.toLocaleString()}`;
        }

        // Upcoming appointments table
        const tbody = document.querySelector('#dash-appt-table tbody');
        if (!tbody) return;

        // Filter and sort for today/upcoming (simplified for mock DB)
        const recent = appts.slice(-5).reverse();

        tbody.innerHTML = recent.map(a => {
            const p = patients.find(pat => pat.id === a.patientId)?.name || 'Unknown';
            const d = doctors.find(doc => doc.id === a.doctorId)?.name || 'Unknown';
            return `
                <tr>
                    <td>${a.date} ${a.time}</td>
                    <td>${p}</td>
                    <td>${d}</td>
                    <td>${a.reason}</td>
                    <td><span class="badge ${a.status === 'Cancelled' ? 'badge-danger' : 'badge-primary'}">${a.status}</span></td>
                </tr>
            `;
        }).join('');
    },

    // --- Patients ---
    renderPatients: function (data = null) {
        const patients = data || DB.getPatients();
        const tbody = document.querySelector('#patients-table tbody');
        if (!tbody) return;

        tbody.innerHTML = patients.map(p => `
            <tr>
                <td style="font-weight: 500;">${p.id}</td>
                <td>${p.name}</td>
                <td>${p.age} / ${p.gender}</td>
                <td>${p.phone}</td>
                <td><span class="badge badge-warning">${p.bloodType}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon edit" onclick="App.editPatient('${p.id}')">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        ${this.currentUser.role === 'Admin' ? `
                        <button class="btn-icon delete" onclick="App.deletePatient('${p.id}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    },
    filterPatients: function (query) {
        const q = query.toLowerCase();
        const filtered = DB.getPatients().filter(p =>
            p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
        );
        this.renderPatients(filtered);
    },
    savePatient: function () {
        if (!document.getElementById('patientForm').checkValidity()) {
            alert('Please fill all required fields');
            return;
        }

        const id = document.getElementById('pat-id').value;
        const data = {
            name: document.getElementById('pat-name').value,
            age: document.getElementById('pat-age').value,
            gender: document.getElementById('pat-gender').value,
            phone: document.getElementById('pat-phone').value,
            bloodType: document.getElementById('pat-blood').value
        };

        if (id) {
            DB.updatePatient(id, data);
        } else {
            DB.addPatient(data);
        }

        this.closeModal('patientModal');
        this.refreshAllData();
    },
    editPatient: function (id) {
        const p = DB.getPatients().find(x => x.id === id);
        if (!p) return;

        document.getElementById('pat-id').value = p.id;
        document.getElementById('pat-name').value = p.name;
        document.getElementById('pat-age').value = p.age;
        document.getElementById('pat-gender').value = p.gender;
        document.getElementById('pat-phone').value = p.phone;
        document.getElementById('pat-blood').value = p.bloodType;

        document.getElementById('patientModalTitle').textContent = `Edit Patient: ${p.id}`;
        this.openModal('patientModal');
    },
    deletePatient: function (id) {
        if (confirm(`Are you sure you want to delete patient ${id}?`)) {
            DB.deletePatient(id);
            this.refreshAllData();
        }
    },

    // --- Doctors ---
    renderDoctors: function () {
        const doctors = DB.getDoctors();
        const tbody = document.querySelector('#doctors-table tbody');
        if (!tbody) return;

        tbody.innerHTML = doctors.map(d => `
            <tr>
                <td style="font-weight: 500;">${d.id}</td>
                <td><div style="display:flex;align-items:center;gap:10px;">
                    <i class="fa-solid fa-user-doctor text-muted"></i> ${d.name}</div></td>
                <td>${d.specialization}</td>
                <td>${d.phone}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon edit" onclick="App.editDoctor('${d.id}')">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        ${this.currentUser.role === 'Admin' ? `
                        <button class="btn-icon delete" onclick="App.deleteDoctor('${d.id}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    },
    saveDoctor: function () {
        if (!document.getElementById('doctorForm').checkValidity()) { alert('Fill fields'); return; }
        const id = document.getElementById('doc-id').value;
        const data = {
            name: document.getElementById('doc-name').value,
            specialization: document.getElementById('doc-spec').value,
            phone: document.getElementById('doc-phone').value
        };

        id ? DB.updateDoctor(id, data) : DB.addDoctor(data);
        this.closeModal('doctorModal');
        this.refreshAllData();
    },
    editDoctor: function (id) {
        const d = DB.getDoctors().find(x => x.id === id);
        if (!d) return;
        document.getElementById('doc-id').value = d.id;
        document.getElementById('doc-name').value = d.name;
        document.getElementById('doc-spec').value = d.specialization;
        document.getElementById('doc-phone').value = d.phone;
        document.getElementById('doctorModalTitle').textContent = `Edit Doctor: ${d.id}`;
        this.openModal('doctorModal');
    },
    deleteDoctor: function (id) {
        if (confirm(`Delete doctor ${id}?`)) { DB.deleteDoctor(id); this.refreshAllData(); }
    },

    // --- Appointments ---
    renderAppointments: function () {
        const appts = DB.getAppointments();
        const patients = DB.getPatients();
        const doctors = DB.getDoctors();
        const tbody = document.querySelector('#appointments-table tbody');
        if (!tbody) return;

        tbody.innerHTML = appts.map(a => {
            const p = patients.find(pat => pat.id === a.patientId)?.name || 'Unknown';
            const d = doctors.find(doc => doc.id === a.doctorId)?.name || 'Unknown';
            return `
                <tr>
                    <td>${a.id}</td>
                    <td>${a.date} <br><span class="text-sm text-muted">${a.time}</span></td>
                    <td>${p}</td>
                    <td>${d}</td>
                    <td>${a.reason}</td>
                    <td><span class="badge ${a.status === 'Cancelled' ? 'badge-danger' : 'badge-primary'}">${a.status}</span></td>
                    <td>
                        ${a.status !== 'Cancelled' ? `
                            <button class="btn btn-danger text-sm" onclick="App.cancelAppointment('${a.id}')">
                                Cancel
                            </button>
                        ` : '-'}
                    </td>
                </tr>
            `;
        }).join('');
    },
    openAppointmentModal: function () {
        const pSel = document.getElementById('appt-patient');
        const dSel = document.getElementById('appt-doctor');

        pSel.innerHTML = DB.getPatients().map(p => `<option value="${p.id}">${p.name}</option>`).join('');
        dSel.innerHTML = DB.getDoctors().map(d => `<option value="${d.id}">${d.name} (${d.specialization})</option>`).join('');

        document.getElementById('appt-modal-error').classList.add('d-none');
        document.getElementById('apptForm').reset();
        this.openModal('apptModal');
    },
    bookAppointment: function () {
        if (!document.getElementById('apptForm').checkValidity()) { alert('Fill all fields'); return; }

        const data = {
            patientId: document.getElementById('appt-patient').value,
            doctorId: document.getElementById('appt-doctor').value,
            date: document.getElementById('appt-date').value,
            time: document.getElementById('appt-time').value,
            reason: document.getElementById('appt-reason').value
        };

        try {
            DB.addAppointment(data);
            this.closeModal('apptModal');
            this.refreshAllData();
        } catch (e) {
            const errDiv = document.getElementById('appt-modal-error');
            errDiv.textContent = e.message;
            errDiv.classList.remove('d-none');
        }
    },
    cancelAppointment: function (id) {
        if (confirm('Cancel appointment?')) {
            DB.cancelAppointment(id);
            this.refreshAllData();
        }
    },

    // --- Billing ---
    renderBilling: function () {
        const invoices = DB.getInvoices();
        const patients = DB.getPatients();
        const tbody = document.querySelector('#invoices-table tbody');
        if (!tbody) return;

        tbody.innerHTML = invoices.map(inv => {
            const p = patients.find(pat => pat.id === inv.patientId)?.name || 'Unknown';
            return `
                <tr>
                    <td><strong>${inv.id}</strong></td>
                    <td>${inv.date}</td>
                    <td>${p}</td>
                    <td>${inv.items.length} items</td>
                    <td style="font-weight: 600;">$${inv.total}</td>
                    <td><span class="badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${inv.status}</span></td>
                    <td>
                        <div class="action-btns">
                            ${inv.status === 'Unpaid' ? `
                                <button class="btn btn-secondary text-sm" onclick="App.markPaid('${inv.id}')">
                                    <i class="fa-solid fa-check"></i> Mark Paid
                                </button>
                            ` : '-'}
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },
    openInvoiceModal: function () {
        const pSel = document.getElementById('inv-patient');
        pSel.innerHTML = DB.getPatients().map(p => `<option value="${p.id}">${p.name}</option>`).join('');

        // Reset items container
        const container = document.getElementById('inv-items-container');
        container.innerHTML = `
            <div class="form-grid mb-2 inv-item-row">
                <input type="text" class="form-control inv-desc" placeholder="Description" required>
                <input type="number" class="form-control inv-amt" placeholder="Amount ($)" required>
            </div>
        `;
        document.getElementById('invoiceForm').reset();
        this.openModal('invoiceModal');
    },
    addInvoiceLineItem: function () {
        const container = document.getElementById('inv-items-container');
        container.insertAdjacentHTML('beforeend', `
            <div class="form-grid mb-2 inv-item-row">
                <input type="text" class="form-control inv-desc" placeholder="Description" required>
                <input type="number" class="form-control inv-amt" placeholder="Amount ($)" required>
            </div>
        `);
    },
    generateInvoice: function () {
        if (!document.getElementById('invoiceForm').checkValidity()) { alert('Fill all fields'); return; }

        const rows = document.querySelectorAll('.inv-item-row');
        const items = [];
        rows.forEach(row => {
            const desc = row.querySelector('.inv-desc').value;
            const amt = row.querySelector('.inv-amt').value;
            if (desc && amt) {
                items.push({ desc, amount: parseFloat(amt) });
            }
        });

        const data = {
            patientId: document.getElementById('inv-patient').value,
            date: new Date().toISOString().split('T')[0],
            items: items,
            status: 'Unpaid'
        };

        DB.addInvoice(data);
        this.closeModal('invoiceModal');
        this.refreshAllData();
    },
    markPaid: function (id) {
        if (confirm('Mark invoice as paid?')) {
            DB.updateInvoiceStatus(id, 'Paid');
            this.refreshAllData();
        }
    },

    // --- Modal Helpers ---
    openModal: function (id) {
        document.getElementById(id).classList.add('active');
    },
    closeModal: function (id) {
        document.getElementById(id).classList.remove('active');
        // Clear hidden ID fields on close as a safety mechanism
        const idField = document.getElementById(id).querySelector('input[type="hidden"]');
        if (idField) idField.value = '';

        // Reset form titles
        if (id === 'patientModal') document.getElementById('patientModalTitle').textContent = 'Add New Patient';
        if (id === 'doctorModal') document.getElementById('doctorModalTitle').textContent = 'Add New Doctor';
    }
};

// Start the APP
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
