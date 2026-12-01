document.getElementById("cekBtn").onclick = () => {
    // JavaScript ini HANYA akan mencari input yang namanya "buah" DAN tipe-nya harus "radio"
    let radioPilih = document.querySelector('input[type="radio"][name="buah"]:checked');
    if (radioPilih) {
        console.log("Buah yang dipilih adalah: " + radioPilih.value);
        alert("Kamu memilih: " + radioPilih.value);
    } else {
        console.log("Belum ada yang dipilih!");
        alert("Pilih salah satu dulu ya!");
    }
};