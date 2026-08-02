// ======================================
// SMARTATTEND AI V4
// script.js
// ======================================

const WEB_APP_URL =
"https://script.google.com/macros/s/AKfycbwbep_3qaBAv3CQKJEeRXKda2vcHwvq9yQbG6RrvNVjfRAR2nQ4JyHI72aQjD-MJyj6sg/exec";

let html5QrCode;
let lastScan = "";

async function startScanner() {

    const status = document.getElementById("status");

    status.className = "status";

    status.innerHTML = "📷 Membuka kamera...";

    html5QrCode = new Html5Qrcode("reader");

    const config = {

        fps: 10,

        qrbox: {
            width: 260,
            height: 260
        }

    };

    try {

        await html5QrCode.start(

            {
                facingMode: "environment"
            },

            config,

            onScanSuccess

        );

        status.innerHTML = "📷 Sila scan QR Code";

    }

    catch(err){

        status.className="status error";

        status.innerHTML=err.message;

    }

}

