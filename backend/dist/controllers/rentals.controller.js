"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RentalsController = void 0;
var fs_1 = __importDefault(require("fs"));
var path_1 = __importDefault(require("path"));
var RentalsController = /** @class */ (function () {
    function RentalsController() {
        this.getRentals = function (req, res) {
            try {
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                console.log("DB filePath:", filePath);
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                var iznajmljivanja = Array.isArray(db.iznajmljivanja) ? db.iznajmljivanja : [];
                var korisnici_1 = Array.isArray(db.korisnici) ? db.korisnici : [];
                var bicikli_1 = Array.isArray(db.bicikli) ? db.bicikli : [];
                // detalji iznajmljivanja
                var rentalsDetailed = iznajmljivanja.map(function (r) {
                    var korisnik = korisnici_1.find(function (k) { return k.username === r.korisnik; });
                    var bicikl = bicikli_1.find(function (b) { return b.id === r.bicikl; });
                    return {
                        id: r.id,
                        korisnik: korisnik ? korisnik.imePrezime : "Nepoznat korisnik",
                        pol: korisnik ? korisnik.pol : "",
                        email: korisnik ? korisnik.email : "",
                        telefon: korisnik ? korisnik.telefon : "",
                        bicikl: bicikl ? bicikl.id : "Nepoznat bicikl",
                        tipBicikla: bicikl ? bicikl.tip : "",
                        cenaPoSatu: bicikl ? bicikl.cena : 0,
                        pocetak: r.pocetak,
                        kraj: r.kraj,
                        cena: r.cena,
                        slika: r.slika
                    };
                });
                res.json(rentalsDetailed);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ poruka: "Greška pri učitavanju iznajmljivanja" });
            }
        };
        this.getUserHistory = function (req, res) {
            try {
                var username_1 = req.params.username;
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var dbRaw = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(dbRaw);
                var userHistory = db.iznajmljivanja.filter(function (r) { return r.korisnik === username_1; });
                res.json(userHistory);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ message: "Greška pri dohvatanju istorije" });
            }
        };
        this.startRental = function (req, res) {
            var _a;
            try {
                var _b = req.body, bikeId_1 = _b.bikeId, username = _b.username;
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db_1 = JSON.parse(rawData);
                // provera bicikla
                var bikeIndex_1 = db_1.bicikli.findIndex(function (b) { return b.id === bikeId_1; });
                if (bikeIndex_1 === -1)
                    return res.status(404).json({ message: "Bicikl nije pronađen" });
                if (db_1.bicikli[bikeIndex_1].status !== "Dostupan")
                    return res.status(400).json({ message: "Bicikl nije dostupan" });
                db_1.bicikli[bikeIndex_1].status = "Iznajmljen";
                // kapacitet parkinga sa kojeg je iznajmljen
                var parking = db_1.parking.find(function (p) { return p.lokacija === db_1.bicikli[bikeIndex_1].lokacija; });
                if (parking) {
                    parking.kapacitet = Math.min(parking.kapacitet + 1, 10);
                }
                // id iznajmljivanja
                var rentalId = "r".concat(((((_a = db_1.iznajmljivanja) === null || _a === void 0 ? void 0 : _a.length) || 0) + 1).toString().padStart(3, '0'));
                var now = new Date();
                var pocetak = "".concat(now.getDate().toString().padStart(2, '0'), ".").concat((now.getMonth() + 1).toString().padStart(2, '0'), ".").concat(now.getFullYear(), " ").concat(now.getHours().toString().padStart(2, '0'), ":").concat(now.getMinutes().toString().padStart(2, '0'));
                var newRental = {
                    id: rentalId,
                    korisnik: username,
                    bicikl: bikeId_1,
                    pocetak: pocetak,
                    kraj: null,
                    cena: 0,
                    slika: ""
                };
                if (!db_1.iznajmljivanja)
                    db_1.iznajmljivanja = [];
                db_1.iznajmljivanja.push(newRental);
                fs_1.default.writeFileSync(filePath, JSON.stringify(db_1, null, 2));
                res.json({ message: "Vožnja započeta", rental: newRental, bike: db_1.bicikli[bikeIndex_1] });
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ message: "Greška pri započinjanju vožnje" });
            }
        };
        this.finishRental = function (req, res) {
            try {
                var id_1 = req.params.id;
                var _a = req.body, ukupnaCena = _a.ukupnaCena, parkingId_1 = _a.parkingId;
                var file = req.file;
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var db = JSON.parse(fs_1.default.readFileSync(filePath, "utf-8"));
                var rental_1 = db.iznajmljivanja.find(function (r) { return r.id === id_1; });
                if (!rental_1)
                    return res.status(404).json({ message: "Rental not found" });
                var now = new Date();
                var kraj = "".concat(now.getDate().toString().padStart(2, '0'), ".").concat((now.getMonth() + 1).toString().padStart(2, '0'), ".").concat(now.getFullYear(), " ").concat(now.getHours().toString().padStart(2, '0'), ":").concat(now.getMinutes().toString().padStart(2, '0'));
                rental_1.kraj = kraj;
                rental_1.cena = ukupnaCena;
                if (file) {
                    rental_1.slika = "/images/".concat(file.filename);
                }
                if (rental_1.bicikl) {
                    var bike = db.bicikli.find(function (b) { return b.id === rental_1.bicikl; });
                    if (bike) {
                        bike.status = "Dostupan";
                        var parking = db.parking.find(function (p) { return p.id === parkingId_1; });
                        if (!parking)
                            return res.status(404).json({ message: "Parking not found" });
                        parking.kapacitet = Math.max(parking.kapacitet - 1, 0);
                        bike.lokacija = parking.lokacija;
                        bike.latitude = parking.latitude;
                        bike.longitude = parking.longitude;
                    }
                }
                fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
                res.json({ message: "Vožnja završena", rental: rental_1 });
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ message: "Greška pri završavanju iznajmljivanja" });
            }
        };
        this.getActiveRental = function (req, res) {
            try {
                var username_2 = req.params.username;
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                var iznajmljivanja = db.iznajmljivanja || [];
                var korisnici = db.korisnici || [];
                var bicikli = db.bicikli || [];
                // aktivno iznajmljivanje
                var activeRental_1 = iznajmljivanja.find(function (r) {
                    return r.korisnik === username_2 && r.kraj === null;
                });
                if (!activeRental_1) {
                    return res.json(null);
                }
                var korisnik = korisnici.find(function (k) { return k.username === username_2; });
                var bicikl = bicikli.find(function (b) { return b.id === activeRental_1.bicikl; });
                var detailedRental = {
                    id: activeRental_1.id,
                    username: activeRental_1.korisnik,
                    bicikl: (bicikl === null || bicikl === void 0 ? void 0 : bicikl.id) || "",
                    tipBicikla: (bicikl === null || bicikl === void 0 ? void 0 : bicikl.tip) || "",
                    cenaPoSatu: (bicikl === null || bicikl === void 0 ? void 0 : bicikl.cena) || 0,
                    pocetak: activeRental_1.pocetak
                };
                res.json(detailedRental);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ message: "Greška pri dohvatanju aktivnog iznajmljivanja" });
            }
        };
    }
    return RentalsController;
}());
exports.RentalsController = RentalsController;
