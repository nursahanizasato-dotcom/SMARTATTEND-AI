const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwbep_3qaBAv3CQKJEeRXKda2vcHwvq9yQbG6RrvNVjfRAR2nQ4JyHI72aQjD-MJyj6sg/exec";

let scanner = null;
let lastScan = "";

async function startScanner() {

    const status = document.getElementById("status");

    try {

        scanner = new Html5Qrcode("reader");

        await scanner.start(

            { facingMode: "environment" },

            {
                fps: 10,
                qrbox: 260
            },

            onScanSuccess

        );

        status.innerHTML = "📷 Sila scan QR Code";

    } catch(err){

        status.className = "status error";
        status.innerHTML = err.message;

    }

}

async function onScanSuccess(decodedText){

    if(decodedText === lastScan) return;

    lastScan = decodedText;

    // Paparkan QR yang berjaya dibaca
    document.getElementById("status").innerHTML =
    "QR Dikesan: " + decodedText + "<br>⏳ Memproses...";

    try{

        const response = await fetch(WEB_APP_URL,{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                qrId:decodedText
            })

        });

        const result = await response.json();

        document.getElementById("status").innerHTML +=
        "<br>Server membalas: " + JSON.stringify(result);

showResult(result);

    }catch(err){

        console.error(err);
        
        document.getElementById("status").className="status error";

        document.getElementById("status").innerHTML=err.message;

        lastScan="";

    }

}

function showResult(result){

    const status=document.getElementById("status");
    const card=document.getElementById("studentCard");

    if(result.status=="SUCCESS"){

        status.className="status success";
        status.innerHTML="✅ Kehadiran berjaya.";

        card.style.display="block";

        document.getElementById("studentName").innerHTML=result.name;
        document.getElementById("studentTingkatan").innerHTML="Tingkatan : "+result.tingkatan;
        document.getElementById("studentClass").innerHTML="Kelas : "+result.class;
        document.getElementById("studentTime").innerHTML=result.time;

        document.getElementById("successSound").play();

    }else{

        status.className="status error";
        status.innerHTML=result.message;
        card.style.display="none";

    }

    setTimeout(function(){

        lastScan="";
        status.className="status";
        status.innerHTML="📷 Sila scan QR Code";
        card.style.display="none";

    },2500);

}

window.onload = startScanner;
