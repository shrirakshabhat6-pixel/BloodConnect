const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// In-Memory Data Storage
let donors = [];
let requests = [];

let donorIdCounter = 1;
let requestIdCounter = 1;

// --- DONOR ENDPOINTS ---

// 1. Create Donor (POST)
app.post('/api/donors', (req, res) => {
    const { name, bloodGroup, contact, location, availability } = req.body;
    if (!name || !bloodGroup || !contact || !location) {
        return res.status(400).json({ error: 'Missing required donor fields.' });
    }
    const newDonor = {
        id: donorIdCounter++,
        name,
        bloodGroup,
        contact,
        location,
        availability: availability !== undefined ? availability : true
    };
    donors.push(newDonor);
    res.status(201).json(newDonor);
});

// 2. Get Donors with Search & Filter (GET)
app.get('/api/donors', (req, res) => {
    const { bloodGroup, location, search } = req.query;
    let filtered = [...donors];

    if (bloodGroup) {
        filtered = filtered.filter(d => d.bloodGroup.toLowerCase() === bloodGroup.toLowerCase());
    }
    if (location) {
        filtered = filtered.filter(d => d.location.toLowerCase().includes(location.toLowerCase()));
    }
    if (search) {
        filtered = filtered.filter(d => 
            d.name.toLowerCase().includes(search.toLowerCase()) || 
            d.location.toLowerCase().includes(search.toLowerCase())
        );
    }
    res.json(filtered);
});

// 3. Update Donor (PUT)
app.put('/api/donors/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = donors.findIndex(d => d.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Donor not found.' });
    }
    donors[index] = { ...donors[index], ...req.body };
    res.json(donors[index]);
});

// 4. Delete Donor (DELETE)
app.delete('/api/donors/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = donors.findIndex(d => d.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Donor not found.' });
    }
    donors.splice(index, 1);
    res.json({ message: 'Donor removed successfully.' });
});

// --- EMERGENCY REQUEST ENDPOINTS ---

// 1. Create Emergency Request (POST)
app.post('/api/requests', (req, res) => {
    const { bloodGroup, units, hospital, location, contact, requiredBy, description } = req.body;
    if (!bloodGroup || !units || !hospital || !location || !contact) {
        return res.status(400).json({ error: 'Missing required request fields.' });
    }
    const newRequest = {
        id: requestIdCounter++,
        bloodGroup,
        units,
        hospital,
        location,
        contact,
        requiredBy: requiredBy || new Date().toISOString(),
        description: description || '',
        status: 'Active'
    };
    requests.push(newRequest);
    res.status(201).json(newRequest);
});

// 2. Get All Emergency Requests (GET)
app.get('/api/requests', (req, res) => {
    res.json(requests);
});

// 3. Get Request Details by ID (GET)
app.get('/api/requests/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const reqItem = requests.find(r => r.id === id);
    if (!reqItem) {
        return res.status(404).json({ error: 'Emergency request not found.' });
    }
    res.json(reqItem);
});

// 4. Update Request Status (PUT)
app.put('/api/requests/:id/status', (req, res) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const reqItem = requests.find(r => r.id === id);
    if (!reqItem) {
        return res.status(404).json({ error: 'Emergency request not found.' });
    }
    if (!['Active', 'Fulfilled', 'Cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status update.' });
    }
    reqItem.status = status;
    res.json(reqItem);
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));