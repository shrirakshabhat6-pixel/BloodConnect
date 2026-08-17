const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    fetchDonors();
    fetchRequests();
});

// Submit Donor Form
document.getElementById('donorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        name: document.getElementById('donorName').value,
        bloodGroup: document.getElementById('donorGroup').value,
        contact: document.getElementById('donorContact').value,
        location: document.getElementById('donorLocation').value
    };

    try {
        const res = await fetch(`${API_URL}/donors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (res.ok) {
            e.target.reset();
            fetchDonors();
        }
    } catch (err) {
        console.error('Error adding donor:', err);
    }
});

// Fetch Donors with Search & Filter
async function fetchDonors() {
    const group = document.getElementById('filterGroup').value;
    const location = document.getElementById('searchLocation').value;

    let url = `${API_URL}/donors?`;
    if (group) url += `bloodGroup=${encodeURIComponent(group)}&`;
    if (location) url += `location=${encodeURIComponent(location)}`;

    try {
        const res = await fetch(url);
        const donors = await res.json();

        const list = document.getElementById('donorList');
        if (donors.length === 0) {
            list.innerHTML = '<li>No donors found.</li>';
            return;
        }

        list.innerHTML = donors.map(d => `
            <li class="item-card">
                <strong>${d.name}</strong> (${d.bloodGroup})<br>
                📍 ${d.location} | 📞 ${d.contact}<br>
                <button class="btn-action" onclick="deleteDonor(${d.id})">Remove</button>
            </li>
        `).join('');
    } catch (err) {
        console.error('Error loading donors:', err);
    }
}

// Delete Donor Record
async function deleteDonor(id) {
    try {
        await fetch(`${API_URL}/donors/${id}`, { method: 'DELETE' });
        fetchDonors();
    } catch (err) {
        console.error('Error deleting donor:', err);
    }
}

// Submit Emergency Request
document.getElementById('requestForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        bloodGroup: document.getElementById('reqGroup').value,
        units: document.getElementById('reqUnits').value,
        hospital: document.getElementById('reqHospital').value,
        location: document.getElementById('reqHospital').value,
        contact: document.getElementById('reqContact').value,
        description: document.getElementById('reqDesc').value
    };

    try {
        const res = await fetch(`${API_URL}/requests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (res.ok) {
            e.target.reset();
            fetchRequests();
        }
    } catch (err) {
        console.error('Error submitting request:', err);
    }
});

// Fetch Emergency Requests
async function fetchRequests() {
    try {
        const res = await fetch(`${API_URL}/requests`);
        const requests = await res.json();

        const list = document.getElementById('requestList');
        if (requests.length === 0) {
            list.innerHTML = '<li>No active emergency requests.</li>';
            return;
        }

        list.innerHTML = requests.map(r => `
            <li class="item-card">
                <span class="badge badge-${r.status.toLowerCase()}">${r.status}</span>
                <strong>Need ${r.units} Units of ${r.bloodGroup}</strong><br>
                🏥 ${r.hospital}<br>
                📞 ${r.contact}<br>
                <em>${r.description || 'No additional details.'}</em><br>
                ${r.status === 'Active' ? `<button class="btn-action" onclick="updateStatus(${r.id}, 'Fulfilled')">Mark Fulfilled</button>` : ''}
            </li>
        `).join('');
    } catch (err) {
        console.error('Error loading requests:', err);
    }
}

// Update Request Status
async function updateStatus(id, status) {
    try {
        await fetch(`${API_URL}/requests/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        fetchRequests();
    } catch (err) {
        console.error('Error updating status:', err);
    }
}