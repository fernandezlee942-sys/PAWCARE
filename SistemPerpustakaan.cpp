#include <iostream>
#include <vector>
#include <string>
#include <cctype> 
// untuk tolower
using namespace std;

// Node
struct Buku {
    int id;
    string judul;
    string pengarang;
    int tahunTerbit;
    float rating;
    string genre;
};

string formatKolom(string teks, int lebarMaks) {
    if ((int)teks.length() > lebarMaks) {
        return teks.substr(0, lebarMaks - 3) + "...";
    }
    // ... is just used just incase the book name is too long (you could prolly do smtg abt it with iomanip but so i dont have to learn tht thing from 0 just for cli formating lets just settle with this guy)
    int selisih = lebarMaks - (int)teks.length();
    return teks + string(selisih > 0 ? selisih : 0, ' ');
}

bool CariStr(const string& str, const string& sub) {
    int lenStr = (int)str.length();
    int lenSub = (int)sub.length();
    if (lenSub == 0) return true;
    if (lenSub > lenStr) return false;
    for (int i = 0; i <= lenStr - lenSub; ++i) {
        bool cocok = true;
        for (int j = 0; j < lenSub; ++j) {
            if (str[i + j] != sub[j]) {
                cocok = false;
                break;
            }
        }
        if (cocok) {
            return true;
        }
    }
    return false;
}

// Searching --> sorting is done in the wrapper function (cariberdasarkanid)
int binarySearchID(const vector<Buku>& data, int low, int high, int target) {
    if (low > high) {
        return -1;
    }
    int mid = low + (high - low) / 2;

    if (data[mid].id == target) {
        return mid;
    } else if (target < data[mid].id) {
        return binarySearchID(data, low, mid - 1, target);
    } else {
        return binarySearchID(data, mid + 1, high, target);
    }
}

class SistemPerpustakaan {
private:
    vector<Buku> daftarBuku;
    vector<vector<int>> adjGraph;

public:
    void tambahBuku(int id, string judul, string pengarang, int tahun, float rating, string genre) {
        Buku b = {id, judul, pengarang, tahun, rating, genre};
        daftarBuku.push_back(b);
        adjGraph.push_back(vector<int>());

        int idxBaru = (int)daftarBuku.size() - 1;
        
        for (int i = 0; i < idxBaru; ++i) {
            if (daftarBuku[i].genre == genre) {
                adjGraph[i].push_back(idxBaru);
                adjGraph[idxBaru].push_back(i);
            }
        }
    }

    void tampilkanDaftar(const vector<Buku>& list) const {
        if (list.empty()) {
            cout << "Tidak ada buku yang ditemukan.\n";
            return;
        }
        cout << "ID   | Judul                     | Pengarang         | Tahun | Rating | Genre\n";   
        for (int i = 0; i < (int)list.size(); ++i) {
            Buku b = list[i];
            string strId = to_string(b.id);
            int padding = 5 - (int)strId.length();
            cout << strId << string(padding > 0 ? padding : 0, ' ') << "| ";
            cout << formatKolom(b.judul, 26) << "| ";
            cout << formatKolom(b.pengarang, 18) << "| ";            
            cout << b.tahunTerbit << "  | ";
            cout << b.rating << "    | ";
            cout << b.genre << "\n";
        }
    }

    void tampilkanSemua() {
        tampilkanDaftar(daftarBuku);
    }

    // Sorting
    void urutkanTahun() {
        vector<Buku> temp = daftarBuku;
        int n = (int)temp.size();
        for (int i = 0; i < n - 1; ++i) {
            for (int j = 0; j < n - 1 - i; ++j) {
                if (temp[j].tahunTerbit > temp[j + 1].tahunTerbit) {
                    swap(temp[j], temp[j + 1]);
                }
            }
        }
        cout << "\nDaftar Buku Berdasarkan Tahun Terbit:\n";
        tampilkanDaftar(temp);
    }

    void urutkanRating() {
        vector<Buku> temp = daftarBuku;
        int n = (int)temp.size();
        for (int i = 0; i < n - 1; ++i) {
            for (int j = 0; j < n - 1 - i; ++j) {
                if (temp[j].rating < temp[j + 1].rating) {
                    swap(temp[j], temp[j + 1]);
                }
            }
        }
        cout << "\nDaftar Buku Berdasarkan Rating:\n";
        tampilkanDaftar(temp);
    }

    void cariBerdasarkanID(int id) {
        vector<Buku> temp = daftarBuku;
        int n = (int)temp.size();
        for (int i = 0; i < n - 1; ++i) {
            for (int j = 0; j < n - 1 - i; ++j) {
                if (temp[j].id > temp[j + 1].id) {
                    swap(temp[j], temp[j + 1]);
                }
            }
        }
        
        int foundIdx = binarySearchID(temp, 0, n - 1, id);
        cout << "\nHasil Pencarian ID: " << id << "\n";
        if (foundIdx != -1) {
            tampilkanDaftar({temp[foundIdx]});
        } else {
            cout << "Buku dengan ID " << id << " tidak ditemukan.\n";
        }
    }

    void cariKeyword(string keyword) {
        vector<Buku> hasil;
        string kwLower = keyword;
        for (int i = 0; i < (int)kwLower.length(); ++i) {
            kwLower[i] = tolower(kwLower[i]);
        }

        for (int i = 0; i < (int)daftarBuku.size(); ++i) {
            Buku b = daftarBuku[i];
            string judulLower = b.judul;
            string pengarangLower = b.pengarang;
            
            for (int k = 0; k < (int)judulLower.length(); ++k) {
                judulLower[k] = tolower(judulLower[k]);
            }
            for (int k = 0; k < (int)pengarangLower.length(); ++k) {
                pengarangLower[k] = tolower(pengarangLower[k]);
            }

            // Memanggil fungsi manual pengganti .find()
            if (CariStr(judulLower, kwLower) || CariStr(pengarangLower, kwLower)) {
                hasil.push_back(b);
            }
        }
        cout << "\nHasil Pencarian \"" << keyword << "\":\n";
        tampilkanDaftar(hasil);
    }

    // Graph
    void rekomendasiBuku(int idBuku) {
        int idxTarget = -1;
        for (int i = 0; i < (int)daftarBuku.size(); ++i) {
            if (daftarBuku[i].id == idBuku) {
                idxTarget = i;
                break;
            }
        }
        if (idxTarget == -1) {
            cout << "ID Buku tidak valid.\n";
            return;
        }
        Buku pusat = daftarBuku[idxTarget];
        cout << "\nRekomendasi Buku Sejenis dengan \"" << pusat.judul << "\":\n";
        const vector<int>& tetangga = adjGraph[idxTarget];
        if (tetangga.empty()) {
            cout << "Tidak ada buku lain dengan genre yang sama.\n";
            return;
        }
        vector<Buku> rekomendasi;
        for (int i = 0; i < (int)tetangga.size(); ++i) {
            int tetanggaIdx = tetangga[i];
            rekomendasi.push_back(daftarBuku[tetanggaIdx]);
        }
        tampilkanDaftar(rekomendasi);
    }
};

int main() {
    SistemPerpustakaan perpustakaan;
    perpustakaan.tambahBuku(101, "Pemrograman C++", "Budi Raharjo", 2018, 4.7, "Teknologi");
    perpustakaan.tambahBuku(102, "Struktur Data & Algoritma", "Rina Lestari", 2021, 4.9, "Teknologi");
    perpustakaan.tambahBuku(103, "Laskar Pelangi", "Andrea Hirata", 2005, 4.8, "Novel");
    perpustakaan.tambahBuku(104, "Bumi Manusia", "Pramoedya A.T.", 1980, 4.9, "Novel");
    perpustakaan.tambahBuku(105, "Desain Sistem Web", "Eko Prasetyo", 2020, 4.3, "Teknologi");
    perpustakaan.tambahBuku(106, "Filosofi Teras", "Henry Manampiring", 2018, 4.6, "Filsafat");
    
    int pilihan;
    do {
        cout << "\nMENU PERPUSTAKAAN\n";
        cout << "1. Tampilkan Semua Buku\n";
        cout << "2. Urutkan Berdasarkan Tahun Terbit\n";
        cout << "3. Urutkan Berdasarkan Rating\n";
        cout << "4. Cari Berdasarkan ID\n";
        cout << "5. Cari Berdasarkan Judul/Pengarang\n";
        cout << "6. Rekomendasi Buku Sejenis\n";
        cout << "0. Keluar\n";
        cout << "Pilihan: "; cin >> pilihan;
        switch (pilihan) {
            case 1:
                cout << "\nSemua Buku:\n";
                perpustakaan.tampilkanSemua();
                break;
            case 2:
                perpustakaan.urutkanTahun();
                break;
            case 3:
                perpustakaan.urutkanRating();
                break;
            case 4: {
                int id;
                cout << "Masukkan ID Buku: ";
                cin >> id;
                perpustakaan.cariBerdasarkanID(id);
                break;
            }
            case 5: {
                string kw;
                cout << "Masukkan Judul/Pengarang: ";
                cin.ignore();
                getline(cin, kw);
                perpustakaan.cariKeyword(kw);
                break;
            }
            case 6: {
                int id;
                cout << "Masukkan ID Buku: ";
                cin >> id;
                perpustakaan.rekomendasiBuku(id);
                break;
            }
            case 0:
                cout << "Keluar program.\n";
                break;
            default:
                cout << "Pilihan tidak valid.\n";
        }
    } while (pilihan != 0);
    return 0;
}