/**
 * Medical Management System - LocalStorage Database Helper
 * Handles all CRUD operations for Entities.
 */

const DB = {
    // Initial Data Seed
    init: function () {
        if (!localStorage.getItem('users')) {
            const users = [
                { id: 1, username: 'admin', password: '123', role: 'Admin', name: 'System Admin' },
                { id: 2, username: 'doctor', password: '123', role: 'Doctor', name: 'Dr. Qadir Bhaiya' },
                { id: 3, username: 'reception', password: '123', role: 'Receptionist', name: 'Jane Doe' }
            ];
            localStorage.setItem('users', JSON.stringify(users));
        }

        if (!localStorage.getItem('patients')) {
            localStorage.setItem('patients', JSON.stringify([
                { id: 'PAT-001', name: 'Alice Smith', age: 34, gender: 'Female', phone: '555-0101', bloodType: 'O+' },
                { id: 'PAT-002', name: 'Bob Johnson', age: 45, gender: 'Male', phone: '555-0102', bloodType: 'A-' }
            ]));
        }

        if (!localStorage.getItem('doctors')) {
            localStorage.setItem('doctors', JSON.stringify([
                { id: 'DOC-001', name: 'Dr. Qadir', specialization: 'Cardiology', phone: '555-0201' },
                { id: 'DOC-002', name: 'Dr. Gregory House', specialization: 'Diagnostic Medicine', phone: '555-0202' }
            ]));
        }

        if (!localStorage.getItem('appointments')) {
            localStorage.setItem('appointments', JSON.stringify([]));
        }

        if (!localStorage.getItem('invoices')) {
            localStorage.setItem('invoices', JSON.stringify([]));
        }
    },

    // Generic Methods
    getAll: function (collection) {
        return JSON.parse(localStorage.getItem(collection)) || [];
    },

    saveAll: function (collection, data) {
        localStorage.setItem(collection, JSON.stringify(data));
    },

    // Generate ID Helpers
    generateId: function (prefix, collection) {
        const items = this.getAll(collection);
        if (items.length === 0) return `${prefix}-001`;

        // Extract numbers and find max
        const maxNum = items.reduce((max, item) => {
            const numParts = item.id.split('-');
            const num = numParts.length > 1 ? parseInt(numParts[1], 10) : 0;
            return num > max ? num : max;
        }, 0);

        return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
    },

    // --- Entity Specific Methods ---

    // Patients
    getPatients: () => DB.getAll('patients'),
    addPatient: function (patientObj) {
        const patients = this.getPatients();
        patientObj.id = this.generateId('PAT', 'patients');
        patients.push(patientObj);
        this.saveAll('patients', patients);
        return patientObj;
    },
    updatePatient: function (id, updatedData) {
        const patients = this.getPatients();
        const index = patients.findIndex(p => p.id === id);
        if (index !== -1) {
            patients[index] = { ...patients[index], ...updatedData };
            this.saveAll('patients', patients);
            return true;
        }
        return false;
    },
    deletePatient: function (id) {
        let patients = this.getPatients();
        patients = patients.filter(p => p.id !== id);
        this.saveAll('patients', patients);
    },

    // Doctors
    getDoctors: () => DB.getAll('doctors'),
    addDoctor: function (doctorObj) {
        const doctors = this.getDoctors();
        doctorObj.id = this.generateId('DOC', 'doctors');
        doctors.push(doctorObj);
        this.saveAll('doctors', doctors);
        return doctorObj;
    },
    updateDoctor: function (id, updatedData) {
        const doctors = this.getDoctors();
        const index = doctors.findIndex(d => d.id === id);
        if (index !== -1) {
            doctors[index] = { ...doctors[index], ...updatedData };
            this.saveAll('doctors', doctors);
            return true;
        }
        return false;
    },
    deleteDoctor: function (id) {
        let doctors = this.getDoctors();
        doctors = doctors.filter(d => d.id !== id);
        this.saveAll('doctors', doctors);
    },

    // Appointments
    getAppointments: () => DB.getAll('appointments'),
    addAppointment: function (apptObj) {
        const appointments = this.getAppointments();

        // Check double booking
        const conflict = appointments.find(a =>
            a.doctorId === apptObj.doctorId &&
            a.date === apptObj.date &&
            a.time === apptObj.time &&
            a.status !== 'Cancelled'
        );

        if (conflict) {
            throw new Error('Doctor already has an appointment at this date and time.');
        }

        apptObj.id = this.generateId('APT', 'appointments');
        apptObj.status = 'Scheduled';
        appointments.push(apptObj);
        this.saveAll('appointments', appointments);
        return apptObj;
    },
    cancelAppointment: function (id) {
        const appointments = this.getAppointments();
        const index = appointments.findIndex(a => a.id === id);
        if (index !== -1) {
            appointments[index].status = 'Cancelled';
            this.saveAll('appointments', appointments);
            return true;
        }
        return false;
    },

    // Invoices
    getInvoices: () => DB.getAll('invoices'),
    addInvoice: function (invoiceObj) {
        const invoices = this.getInvoices();
        invoiceObj.id = this.generateId('INV', 'invoices');

        // Calculate Total
        const total = invoiceObj.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
        invoiceObj.total = total;

        invoices.push(invoiceObj);
        this.saveAll('invoices', invoices);
        return invoiceObj;
    },
    updateInvoiceStatus: function (id, status) {
        const invoices = this.getInvoices();
        const index = invoices.findIndex(i => i.id === id);
        if (index !== -1) {
            invoices[index].status = status; // e.g., 'Paid'
            this.saveAll('invoices', invoices);
            return true;
        }
        return false;
    }
};

// Initialize on script load
DB.init();
