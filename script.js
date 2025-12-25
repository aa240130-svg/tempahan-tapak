// --- 1. LOGIK LOGIN & DASHBOARD ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        if (user === "admin" && pass === "1234") {
            document.getElementById('loginSection').style.display = 'none';
            document.getElementById('adminDashboard').style.display = 'block';
            displayData();
            updateAdminStats(); // Papar statistik baki bila login
        } else {
            document.getElementById('errorMessage').style.display = 'block';
        }
    });
}

function logout() {
    window.location.reload();
}

// --- 2. SIMPAN DATA PELANGGAN (sewa.html) ---
const rentalForm = document.getElementById('rentalForm');
if (rentalForm) {
    rentalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const fileInput = document.getElementById('licenseImg');
        const file = fileInput.files[0];

        if (file) {
            const reader = new FileReader();
            reader.onloadend = function() {
                const rentalData = {
                    name: document.getElementById('name').value,
                    ic: document.getElementById('ic').value,
                    licenseNo: document.getElementById('licenseNo').value,
                    tapak: document.getElementById('tapak').value, // Simpan nilai asal (A/B/C)
                    img: reader.result,
                    status: "Pending"
                };

                let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
                bookings.push(rentalData);
                localStorage.setItem('bookings', JSON.stringify(bookings));
                
                alert('Permohonan berjaya dihantar!');
                window.location.href = 'index.html';
            };
            reader.readAsDataURL(file);
        }
    });
}

// --- 3. PENGURUSAN HAD & STATISTIK ADMIN ---
function saveLimits() {
    const limits = {
        A: parseInt(document.getElementById('limitA').value) || 0,
        B: parseInt(document.getElementById('limitB').value) || 0,
        C: parseInt(document.getElementById('limitC').value) || 0
    };

    localStorage.setItem('siteLimits', JSON.stringify(limits));
    alert("Had bilangan tapak berjaya dikemaskini!");
    updateAdminStats(); 
    updateLiveCounter();
}

function updateAdminStats() {
    const savedLimits = JSON.parse(localStorage.getItem('siteLimits')) || { A: 10, B: 10, C: 10 };
    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    const jenisTapak = ['A', 'B', 'C'];

    jenisTapak.forEach(kod => {
        const limitSemasa = savedLimits[kod];
        // PEMBETULAN: Filter fleksibel untuk "Tapak A" atau "A"
        const terjual = bookings.filter(b => 
            (b.tapak === kod || b.tapak === `Tapak ${kod}`) && b.status === "Approved"
        ).length;
        
        const baki = limitSemasa - terjual;

        // Update teks "Tersedia" di admin
        const adminBakiEl = document.getElementById(`adminBaki${kod}`);
        if (adminBakiEl) {
            adminBakiEl.innerText = `${baki < 0 ? 0 : baki} / ${limitSemasa}`;
            adminBakiEl.style.color = baki <= 2 ? "#e74c3c" : "#2ecc71";
        }

        // Set nilai input box
        const inputEl = document.getElementById(`limit${kod}`);
        if (inputEl) inputEl.value = limitSemasa;
    });
}

// --- 4. LIVE COUNTER (Laman Utama) ---
function updateLiveCounter() {
    const savedLimits = JSON.parse(localStorage.getItem('siteLimits')) || { A: 10, B: 10, C: 10 };
    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    const jenisTapak = ['A', 'B', 'C'];

    jenisTapak.forEach(kod => {
        const limitSemasa = savedLimits[kod];
        const terjual = bookings.filter(b => 
            (b.tapak === kod || b.tapak === `Tapak ${kod}`) && b.status === "Approved"
        ).length;
        
        const baki = limitSemasa - terjual;
        const bakiEl = document.getElementById(`baki${kod}`);
        const fillEl = document.getElementById(`fill${kod}`);
        
        if (bakiEl) bakiEl.innerText = baki < 0 ? 0 : baki;
        
        if (fillEl) {
            let peratus = (baki / limitSemasa) * 100;
            fillEl.style.width = (peratus < 0 ? 0 : peratus) + "%";
            fillEl.style.background = baki <= 2 ? "#e74c3c" : "#2ecc71";
        }
    });
}

// --- 5. PAPAR JADUAL ADMIN ---
function displayData() {
    const tableBody = document.getElementById('adminTableBody');
    if (!tableBody) return;

    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    tableBody.innerHTML = "";

    bookings.forEach((item, index) => {
        const currentStatus = item.status || "Pending";
        let color = currentStatus === "Approved" ? "#27ae60" : (currentStatus === "Rejected" ? "#e74c3c" : "#f39c12");

        let actionContent = currentStatus === "Pending" ? `
            <button onclick="updateStatus(${index}, 'Approved')" style="background:#2ecc71; color:white; border:none; padding:8px 12px; border-radius:4px; cursor:pointer; margin-right:5px;">Approve</button>
            <button onclick="updateStatus(${index}, 'Rejected')" style="background:#e74c3c; color:white; border:none; padding:8px 12px; border-radius:4px; cursor:pointer;">Reject</button>
        ` : `
            <span style="color:${color}; font-weight:bold;">${currentStatus}</span>
            <button onclick="deleteBooking(${index})" style="background:#c0392b; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-left:10px;">Hapus</button>
        `;

        tableBody.innerHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.ic}</td>
                <td>${item.licenseNo}</td>
                <td>${item.tapak}</td>
                <td><button onclick="openImage('${item.img}')" style="background:#3498db; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Lihat</button></td>
                <td>${actionContent}</td>
            </tr>
        `;
    });
}

// --- 6. FUNGSI UTILITI ---
function updateStatus(index, newStatus) {
    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    bookings[index].status = newStatus;
    localStorage.setItem('bookings', JSON.stringify(bookings));
    displayData();
    updateAdminStats();
    updateLiveCounter();
}

function deleteBooking(index) {
    if (confirm("Hapus rekod ini?")) {
        let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
        bookings.splice(index, 1);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        displayData();
        updateAdminStats();
        updateLiveCounter();
    }
}

function openImage(base64) {
    const win = window.open();
    win.document.write(`<img src="${base64}" style="max-width:100%">`);
}

// --- 7. PANGGILAN AUTOMATIK ---
window.addEventListener('load', function() {
    updateLiveCounter();
    if (document.getElementById('adminTableBody')) {
        displayData();
        updateAdminStats();
    }
});