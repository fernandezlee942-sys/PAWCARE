// hello();
// goodbye();

// jangan tls hello(goodbye()) nnit malah goodbye terlanjur dijalankan dluan
hello(goodbye); 

function hello(callback){ 
    setTimeout(() => {
        console.log("hello");
        callback();
    }, 3000);
}
// call back harus ad didalam timeout klo g nnti bakal kek kasus biasa goodbye dlu baru hello


function goodbye(){
    console.log("goodbye");
}


// web g bakalan nunggu hello selesai baru kerjain goodbye
// ia bakal jalanin hello hbs to goodbye karna fungsi hello hrs nunggu 3 detik ujungnya output nya jdi goodbye baru hello padahal urutanny slh karna itu kt pake callback
// caranya itu kt jadikan fungsi a jdi parameter fungsi b

// fungsi map buat array baru dri array yang lama tanpa harus sentuh array lama (buat semacam duplikat)
// const array =[1,2,3];
// function squaer(){
// math.pow(element)
// return math.pow(element,2);
// }
// const square = numbers.map(square)

// filter gunanya kek buat bikin salinan array cuman ia cmn bakal print yg lewat suatu fungsi 
const ages = [32, 33, 16, 40];

document.getElementById("demo").innerHTML = ages.filter(checkAdult);

function checkAdult(age) {
  return age >= 18;
}
