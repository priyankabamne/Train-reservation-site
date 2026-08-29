// Mock Database Structures (Using LocalStorage to simulate backend persistency)
const MOCK_TRAINS = [
    { id: "T101", name: "Rajdhani Express", from: "New Delhi", to: "Mumbai Central", dep: "16:30", arr: "08:15", duration: "15h 45m", price: 2100, bookedSeats: ["A1", "A2", "B4"] },
    { id: "T102", name: "Shatabdi Express", from: "New Delhi", to: "Kolkata", dep: "06:00", arr: "20:45", duration: "14h 45m", price: 1850, bookedSeats: ["C1", "C2"] },
    { id: "T103", name: "Duronto Express", from: "Mumbai Central", to: "Bengaluru", dep: "23:00", arr: "19:15", duration: "20h 15m", price: 1600, bookedSeats: [] },
    { id: "T104", name: "Vande Bharat", from: "Bengaluru", to: "New Delhi", dep: "05:55", arr: "14:20", duration: "08h 25m", price: 2450, bookedSeats: ["A1", "A2", "A3", "A4", "B1"] }
];

// App State Core Variables
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let activeTrain = null;
let selectedSeats = [];

// DOM Element Selectors
document.addEventListener("DOMContentLoaded", () => {
    initApp();
    setupEventListeners();
});

function initApp() {
    // Restrict Travel Date input to modern/future dates dynamically
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('travel-date').setAttribute('min', today);

    if (currentUser) {
        showDashboard();
    } else {
        showAuth();
    }
}

function showAuth() {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('user-profile').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    document.getElementById('user-profile').classList.remove('hidden');
    document.getElementById('username-display').textContent = `Hi, ${currentUser.name}`;
    renderBookingHistory();
}

function setupEventListeners() {
    // Auth Tabs Switching logic
    document.getElementById('tab-login').addEventListener('click', () => toggleAuthTabs('login'));
    document.getElementById('tab-register').addEventListener('click', () => toggleAuthTabs('register'));

    // Forms Submission Interceptions
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('search-form').addEventListener('submit', handleSearch);
    
    // Logout Action
    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        currentUser = null;
        showAuth();
    });

    // Booking actions & Modal closing bindings
    document.querySelector('.close-modal').addEventListener('click', closeModal);
    document.getElementById('confirm-booking-btn').addEventListener('click', processBooking);
}

function toggleAuthTabs(type) {
    if (type === 'login') {
        document.getElementById('tab-login').classList.add('active');
        document.getElementById('tab-register').classList.remove('active');
        document.getElementById('login-form').classList.remove('hidden');
        document.getElementById('register-form').classList.add('hidden');
    } else {
        document.getElementById('tab-register').classList.add('active');
        document.getElementById('tab-login').classList.remove('active');
        document.getElementById('register-form').classList.remove('hidden');
        document.getElementById('login-form').classList.add('hidden');
    }
}

// Handler Functions for Auth Flows
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    const user = users.find(u => u.email === email);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showDashboard();
        e.target.reset();
    } else {
        alert("Account not found. Please register first!");
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    if(users.some(u => u.email === email)) {
        alert("Email already registered!");
        return;
    }

    const newUser = { id: 'U' + Date.now(), name, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    alert("Registration Successful! Please login.");
    toggleAuthTabs('login');
    e.target.reset();
}

// Handler Functions for Search Filtering Algorithms
function handleSearch(e) {
    e.preventDefault();
    const from = document.getElementById('from-station').value;
    const to = document.getElementById('to-station').value;

    if (from === to) {
        alert("Origin and Destination cannot be the same!");
        return;
    }

    // Dynamic Filter processing simulated locally
    const filteredTrains = MOCK_TRAINS.filter(t => t.from === from && t.to === to);
    renderTrains(filteredTrains);
}

function renderTrains(trains) {
    const container = document.getElementById('results-container');
    const listElement = document.getElementById('trains-list');
    listElement.innerHTML = '';

    if (trains.length === 0) {
        listElement.innerHTML = `<p class="card" style="text-align:center; color: var(--text-muted)">No matching trains running on this route.</p>`;
    } else {
        trains.forEach(train => {
            const totalAvailable = 20 - train.bookedSeats.length;
            const trainHtml = `
                <div class="train-card">
                    <div class="train-info">
                        <h4>${train.name} (${train.id})</h4>
                        <p class="train-route">${train.from} <i class="fa-solid fa-arrow-right"></i> ${train.to}</p>
                    </div>
                    <div class="train-schedule">
                        <p class="time">${train.dep}</p>
                        <p class="duration">${train.duration}</p>
                        <p class="time" style="color:var(--text-muted); font-size:1rem">${train.arr}</p>
                    </div>
                    <div class="train-fare">
                        <p class="price">₹${train.price}</p>
                        <p class="seats-left">${totalAvailable} seats left</p>
                        <button class="btn btn-success" style="margin-top: 0.5rem; padding: 0.5rem 1rem;" onclick="openBookingModal('${train.id}')">Book Now</button>
                    </div>
                </div>
            `;
            listElement.insertAdjacentHTML('beforeend', trainHtml);
        });
    }
    container.classList.remove('hidden');
}

// Modal Seat Engine management
window.openBookingModal = function(trainId) {
    activeTrain = MOCK_TRAINS.find(t => t.id === trainId);
    selectedSeats = [];
    
    document.getElementById('modal-train-name').textContent = activeTrain.name;
    document.getElementById('modal-route-text').textContent = `${activeTrain.from} to ${activeTrain.to}`;
    document.getElementById('modal-price').textContent = activeTrain.price;
    
    renderSeatGrid();
    updateSummary();
    document.getElementById('booking-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('booking-modal').classList.add('hidden');
    activeTrain = null;
    selectedSeats = [];
}

function renderSeatGrid() {
    const grid = document.getElementById('seat-grid');
    grid.innerHTML = '';
    
    const rows = ['A', 'B', 'C', 'D'];
    
    rows.forEach(row => {
        for(let i=1; i<=5; i++) {
            const seatId = `${row}${i}`;
            const isBooked = activeTrain.bookedSeats.includes(seatId);
            
            const seatBtn = document.createElement('div');
            seatBtn.className = `seat ${isBooked ? 'occupied' : 'available'}`;
            seatBtn.textContent = seatId;
            
            if(!isBooked) {
                seatBtn.addEventListener('click', () => handleSeatSelection(seatBtn, seatId));
            }
            grid.appendChild(seatBtn);
        }
    });
}

function handleSeatSelection(element, seatId) {
    if(element.classList.contains('selected')) {
        element.classList.remove('selected');
        selectedSeats = selectedSeats.filter(id => id !== seatId);
    } else {
        element.classList.add('selected');
        selectedSeats.push(seatId);
    }
    updateSummary();
}

function updateSummary() {
    const count = selectedSeats.length;
    const confirmBtn = document.getElementById('confirm-booking-btn');
    
    document.getElementById('selected-seats-count').textContent = count > 0 ? selectedSeats.join(', ') : 'None';
    document.getElementById('total-fare-amount').textContent = count * (activeTrain ? activeTrain.price : 0);
    
    confirmBtn.disabled = count === 0;
}

// Process State Data changes
function processBooking() {
    if(!currentUser || !activeTrain || selectedSeats.length === 0) return;
    
    const travelDate = document.getElementById('travel-date').value;
    const totalFare = selectedSeats.length * activeTrain.price;
    const pnr = 'PNR' + Math.floor(100000 + Math.random() * 900000);
    
    const newBooking = {
        pnr,
        trainId: activeTrain.id,
        trainName: activeTrain.name,
        route: `${activeTrain.from} ➔ ${activeTrain.to}`,
        date: travelDate,
        seats: selectedSeats,
        fare: totalFare,
        status: 'Confirmed'
    };

    // Save Booking transaction state to Local User Storage
}