let userName ="Ferfer  and";
console.log(userName.charAt(0));
// hasilnya F

console.log(userName.indexOf(e));
// hasilnya 1

console.log(userName.lastIndexOf(e));
// hasilnya 4

console.log(userName.trim());
// hasilnya ferferand

// .toUpperCase();
// .toLowerCase();
// .repeat(3); --> print string 3 kali

let result = userName.startsWith(" ")
if(result){
    console.log("Username cant begin with ' ' ");
}
else{
    console.log(userName);
}
// also a .endswith

// .includes("avs");


let phoneNum = "123-345-454";
phoneNum = phoneNum.replaceAll("-","");
console.log(phoneNum)
// ni buat ganti - jadi takda apa2 aka dihps bs aj diganti jdi kek / dkk 

// theres also this thing called .padstart, lets say .patstart(15,"0"), nnti diawal ia bkl trk 000 ampe total karakternya pas 15
// .padend jg


const fullName = "adb ssdd";
let firstName = fullName.slice(0,2);
console.log(firstName);
let lastName = fullName.slice(4, 8);
// let lastName =  fullanme.slice(4); bakal mulai dri index 4 ampe akhir

let lastChar = fullName.slice(-2);
// ngambil 2 karakter terakhir dari string



let namaLengkap = "Budi Santoso Pratama Putra";
// Pecah string berdasarkan spasi
let bagianNama = namaLengkap.split(' ');
console.log(bagianNama);
// Hasil: ["Budi", "Santoso", "Pratama", "Putra"]

console.log(bagianNama[0]); // Hasil: "Budi" (Bagian 1)
console.log(bagianNama[1]); // Hasil: "Santoso" (Bagian 2)
console.log(bagianNama[2]); // Hasil: "Pratama" (Bagian 3)
console.log(bagianNama[3]); // Hasil: "Putra" (Bagian 4)



// cari koordinat spasi with array
let teks = "Budi Santoso Pratama Putra";
let posisiSpasi = [];

// Cari semua spasi menggunakan matchAll
for (let match of teks.matchAll(/\s/g)) {
    posisiSpasi.push(match.index); // Simpan indeks lokasinya
}

console.log("Semua indeks spasi:", posisiSpasi);
// Hasil: [4, 12, 20]

// Cara mengaksesnya:
console.log("Spasi pertama:", posisiSpasi[0]); // 4
console.log("Spasi kedua:", posisiSpasi[1]);   // 12




let teksKotor = "   Budi    Santoso    Pratama   ";

// Menghapus spasi di kiri-kanan DAN merapikan spasi berlebih di tengah
let teksBersih = teksKotor.trim().replace(/\s+/g, ' ');
// s+ cari spasi dan enter yg jlhny lbh dri 1 secara beruntun
// g artiny cri dri awal ampe akhir g cmn yg pertama

console.log(teksBersih);
// Hasil: "Budi Santoso Pratama"
console.log("Spasi ketiga:", posisiSpasi[2]);   // 20



const email = "Ferfer@gmail.com";

let extension = email.slice(email.indexOf('@'));
// let extension = email.slice(email.indexOf('@')+1);
// (kalo +1 @nya bakal ketampil)
// buat cek akun aja pastikan cmn nerima gmail


// = assignment
// == comparision
// strict equality chck for values and datatype if its equal or not

// !=
// !==

// for(let i =9;i<=2;i++){
// }
// while(A>1){}
// do{}while()


// let a =Math.floor(Math.random()*6)

function abc(){
    return 1+1;
}

let fruit = [1,2,3];
console.log(fruit[0]);
console.log(fruit);
// print semua
// fruit.push(3); tmbh elemen di blkg array
// fruit.pop(); hps elemen terakhir array
// unshift tmbh elemen di dpn array

// let index = fruit.indexOf(1);

// let maximum = Math.max(fruit);
// klo gw pake fruit gini mentah2 nnti outputnya NaN
// jdi klo mau nilai max dri array caranya Math.max(...fruit); --> spread operator namanya

let username = "ferfer ferder";
let letters = [...username].join("-");
//output f-e-r-f-e-r- -f-e-r-d-e-r
// klo g pake join samsek hasil console lognya bakal dalam bntk array berisi (cmn 1 line g kek biasanya yg console log 1 per 1)

let fruits = ["apple", "banana"];
let vegetables = ["carrots", "celery"];

// let foods = [...fruits, ...vegetables, "eggs", 'milk'];
// gabungin array


// rest parameter kebalikan dri spread 
const food1 = "p";
const food2 = "pi";
const food3 = "piz";
   
function OpenFridge(...foods){
    console.log(foods);
}
function GetFood(...foods){
    return foods;
}

OpenFridge(food1,food2,food3);
const foods = GetFood(food1,food2,food3);

// bahasa enakny kau bs trk parameter sbnyk yg kau mau msh lom tau sih gmn klo ada parameter lain kek int dkk

