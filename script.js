const WEB_APP_URL =
"https://script.google.com/macros/s/AKfycbwbep_3qaBAv3CQKJEeRXKda2vcHwvq9yQbG6RrvNVjfRAR2nQ4JyHI72aQjD-MJyj6sg/exec";

let scanner = null;
let lastScan = "";

async function startScanner() {

    const status = document.getElementById("status");

    status.className = "status";
    status.innerHTML = "📷 Membuka kamera...";

    try {

        scanner = new Html5Qrcode("reader");

        await scanner.start(

            {
                facingMode: "environment"
            },

            {
                fps: 10,
                qrbox: {
                    width: 260,
                    height: 260
                }
            },

            onScanSuccess

        );

        status.innerHTML = "📷 Sila scan QR Code";

    }

    catch(err){

        console.log(err);

        status.className = "status error";

        status.innerHTML = err.message;

    }

}

async function onScanSuccess(decodedText) {

    if (decodedText === lastScan) return;

    lastScan = decodedText;

    const status = document.getElementById("status");

    status.className = "status";

    status.innerHTML = "⏳ Memproses...";

    try {

        // Hentikan scanner sementara
        if (scanner) {
            await scanner.stop();
            await scanner.clear();
            scanner = null;
        }

        const response = await fetch(WEB_APP_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                qrId: decodedText
            })

        });

        const result = await response.json();

        showResult(result);

    }

    catch (err) {

        console.error(err);

        status.className = "status error";

        status.innerHTML = "❌ " + err.message;

        lastScan = "";

        setTimeout(function () {

            startScanner();

        }, 1500);

    }

}

function showResult(result) {

    const status = document.getElementById("status");
    const card = document.getElementById("studentCard");

    if (result.status === "SUCCESS") {

        status.className = "status success";
        status.innerHTML = "✅ Kehadiran berjaya";

        card.style.display = "block";

        document.getElementById("studentName").innerHTML = result.name;
        document.getElementById("studentTingkatan").innerHTML =
            "Tingkatan : " + result.tingkatan;
        document.getElementById("studentClass").innerHTML =
            "Kelas : " + result.class;
        document.getElementById("studentTime").innerHTML =
            "Masa : " + result.time;

        document.getElementById("successSound").play();

    }

    else if (result.status === "ALREADY") {

        status.className = "status error";
        status.innerHTML = "⚠️ Murid sudah hadir";

        card.style.display = "block";

        document.getElementById("studentName").innerHTML = result.name;
        document.getElementById("studentTingkatan").innerHTML =
            "Tingkatan : " + result.tingkatan;
        document.getElementById("studentClass").innerHTML =
            "Kelas : " + result.class;
        document.getElementById("studentTime").innerHTML =
            "Masa : " + result.time;

    }

    else {

        status.className = "status error";
        status.innerHTML = result.message || "QR Code tidak sah.";

        card.style.display = "none";

    }

    setTimeout(async function () {

        lastScan = "";

        card.style.display = "none";

        status.className = "status";
        status.innerHTML = "📷 Sila scan QR Code";

        startScanner();

    }, 2500);

}

window.addEventListener("load", function () {

    startScanner();

});
