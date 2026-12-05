import './css/LoadingCat.css';

/* Layar tunggu kucing yang menutupi seluruh halaman selama isi teks
  halaman masih dimuat dari database. Komponen ini hanya menggambar
  lapisan penutup. Halaman yang memakainya menentukan sendiri kapan
  lapisan ini tampil dan kapan lapisan ini berhenti tampil.
  Lapisan berhenti tampil begitu data halaman selesai dimuat, baik
  muatan itu berhasil, gagal, maupun hasilnya kosong. */
function LoadingCat({ show = true }) {
  if (!show) return null;
  return (
    <div className="pawload-overlay" role="status" aria-label="Loading Please Wait.." data-loading-cat="">
      <h1 className="pawload-title">Loading Please Wait..</h1>
      <div className="pawload-cat" aria-hidden="true">
        <div className="pawload-shadow"></div>
        <div className="pawload-tail"></div>
        <div className="pawload-body"></div>
        <div className="pawload-head">
          <div className="pawload-ear pawload-ear-left"></div>
          <div className="pawload-ear pawload-ear-right"></div>
          <div className="pawload-eye pawload-eye-left"></div>
          <div className="pawload-eye pawload-eye-right"></div>
          <div className="pawload-nose"></div>
        </div>
        <div className="pawload-paws">
          <div className="pawload-paw"></div>
          <div className="pawload-paw"></div>
        </div>
      </div>
    </div>
  );
}

export default LoadingCat;
