"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BikesController = void 0;
var fs_1 = __importDefault(require("fs"));
var path_1 = __importDefault(require("path"));
var qrcode_1 = __importDefault(require("qrcode"));
var BikesController = /** @class */ (function () {
    function BikesController() {
        var _this = this;
        this.getBikes = function (req, res) {
            try {
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                res.json(db.bicikli);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ poruka: "Greška pri učitavanju bicikala" });
            }
        };
        this.addBike = function (req, res) { return __awaiter(_this, void 0, void 0, function () {
            var filePath, rawData, db, adresa, geoRes, geoData, latitude, longitude, noviBicikl, qrText, _a, err_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 4, , 5]);
                        filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                        rawData = fs_1.default.readFileSync(filePath, "utf-8");
                        db = JSON.parse(rawData);
                        adresa = req.body.lokacija;
                        return [4 /*yield*/, fetch("https://nominatim.openstreetmap.org/search?q=".concat(encodeURIComponent(adresa + ", Belgrade, Serbia"), "&format=json&limit=1"), {
                                headers: {
                                    "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
                                }
                            })];
                    case 1:
                        geoRes = _b.sent();
                        return [4 /*yield*/, geoRes.json()];
                    case 2:
                        geoData = _b.sent();
                        latitude = null;
                        longitude = null;
                        if (geoData.length > 0) {
                            latitude = geoData[0].lat;
                            longitude = geoData[0].lon;
                        }
                        else {
                            console.warn("Adresa nije pronađena, koordinate nisu dodate");
                        }
                        noviBicikl = {
                            id: this.generateBikeId(db.bicikli),
                            lokacija: adresa,
                            tip: req.body.tip,
                            cena: req.body.cena,
                            status: req.body.status,
                            latitude: latitude,
                            longitude: longitude,
                            qrCode: ""
                        };
                        qrText = JSON.stringify({
                            bikeId: noviBicikl.id,
                            action: "reserve"
                        });
                        _a = noviBicikl;
                        return [4 /*yield*/, qrcode_1.default.toDataURL(qrText)];
                    case 3:
                        _a.qrCode = _b.sent();
                        db.bicikli.push(noviBicikl);
                        fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
                        res.json({ poruka: "Bicikl dodat", bicikl: noviBicikl });
                        return [3 /*break*/, 5];
                    case 4:
                        err_1 = _b.sent();
                        console.error(err_1);
                        res.status(500).json({ poruka: "Greška pri dodavanju bicikla" });
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        }); };
        this.getBikeById = function (req, res) {
            try {
                var id_1 = req.params.id;
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                var bike = db.bicikli.find(function (b) { return b.id === id_1; });
                if (!bike) {
                    return res.status(404).json({ poruka: "Bicikl nije pronađen" });
                }
                res.json(bike);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ poruka: "Greška pri dohvaćanju bicikla" });
            }
        };
        this.updateBike = function (req, res) { return __awaiter(_this, void 0, void 0, function () {
            var id_2, _a, lokacija, tip, cena, status_1, filePath, rawData, db, index, latitude, longitude, geoRes, geoData, qrCode, qrText, err_2;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 6, , 7]);
                        id_2 = req.params.id;
                        _a = req.body, lokacija = _a.lokacija, tip = _a.tip, cena = _a.cena, status_1 = _a.status;
                        filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                        rawData = fs_1.default.readFileSync(filePath, "utf-8");
                        db = JSON.parse(rawData);
                        index = db.bicikli.findIndex(function (b) { return b.id === id_2; });
                        if (index === -1) {
                            return [2 /*return*/, res.status(404).json({ poruka: "Bicikl nije pronađen" })];
                        }
                        latitude = db.bicikli[index].latitude;
                        longitude = db.bicikli[index].longitude;
                        if (!(lokacija && lokacija !== db.bicikli[index].lokacija)) return [3 /*break*/, 3];
                        return [4 /*yield*/, fetch("https://nominatim.openstreetmap.org/search?q=".concat(encodeURIComponent(lokacija + ", Belgrade, Serbia"), "&format=json&limit=1"), {
                                headers: {
                                    "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
                                }
                            })];
                    case 1:
                        geoRes = _b.sent();
                        return [4 /*yield*/, geoRes.json()];
                    case 2:
                        geoData = _b.sent();
                        if (geoData.length > 0) {
                            latitude = geoData[0].lat;
                            longitude = geoData[0].lon;
                        }
                        else {
                            console.warn("Adresa nije pronađena, koordinate nisu promenjene");
                            latitude = null;
                            longitude = null;
                        }
                        _b.label = 3;
                    case 3:
                        qrCode = db.bicikli[index].qrCode;
                        if (!!qrCode) return [3 /*break*/, 5];
                        qrText = JSON.stringify({
                            bikeId: id_2,
                            action: "reserve"
                        });
                        return [4 /*yield*/, qrcode_1.default.toDataURL(qrText)];
                    case 4:
                        qrCode = _b.sent();
                        _b.label = 5;
                    case 5:
                        db.bicikli[index] = __assign(__assign({}, db.bicikli[index]), { lokacija: lokacija, tip: tip, cena: cena, status: status_1, latitude: latitude, longitude: longitude, qrCode: qrCode });
                        fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
                        res.json({ poruka: "Bicikl uspešno izmenjen", bicikl: db.bicikli[index] });
                        return [3 /*break*/, 7];
                    case 6:
                        err_2 = _b.sent();
                        console.error(err_2);
                        res.status(500).json({ poruka: "Greška pri izmeni bicikla" });
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        }); };
        this.getParkings = function (req, res) {
            try {
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                var availableParkings = db.parking.filter(function (p) { return p.kapacitet > 0; });
                res.json(availableParkings);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ message: "Greška pri učitavanju parkinga" });
            }
        };
        this.getParkingById = function (req, res) {
            try {
                var id_3 = req.params.id;
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                var parking = db.parking.find(function (p) { return p.id === id_3; });
                if (!parking) {
                    return res.status(404).json({ message: "Parking nije pronađen" });
                }
                res.json(parking);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ message: "Greška servera" });
            }
        };
        this.addParking = function (req, res) { return __awaiter(_this, void 0, void 0, function () {
            var filePath, rawData, db, adresa, geoRes, geoData, latitude, longitude, noviParking, err_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                        rawData = fs_1.default.readFileSync(filePath, "utf-8");
                        db = JSON.parse(rawData);
                        adresa = req.body.lokacija;
                        return [4 /*yield*/, fetch("https://nominatim.openstreetmap.org/search?q=".concat(encodeURIComponent(adresa + ", Belgrade, Serbia"), "&format=json&limit=1"), {
                                headers: {
                                    "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
                                }
                            })];
                    case 1:
                        geoRes = _a.sent();
                        return [4 /*yield*/, geoRes.json()];
                    case 2:
                        geoData = _a.sent();
                        latitude = null;
                        longitude = null;
                        if (geoData.length > 0) {
                            latitude = geoData[0].lat;
                            longitude = geoData[0].lon;
                        }
                        else {
                            console.warn("Adresa nije pronađena, koordinate nisu dodate");
                        }
                        noviParking = {
                            id: "p" + this.generateParkingId(db.parking),
                            lokacija: adresa,
                            kapacitet: req.body.kapacitet,
                            latitude: latitude,
                            longitude: longitude,
                        };
                        db.parking.push(noviParking);
                        fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
                        res.json({ poruka: "Parking dodat", parking: noviParking });
                        return [3 /*break*/, 4];
                    case 3:
                        err_3 = _a.sent();
                        console.error(err_3);
                        res.status(500).json({ poruka: "Greška pri dodavanju parkinga" });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); };
        this.updateParking = function (req, res) { return __awaiter(_this, void 0, void 0, function () {
            var id_4, _a, lokacija, kapacitet, filePath, rawData, db, index, latitude, longitude, geoRes, geoData, err_4;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 4, , 5]);
                        id_4 = req.params.id;
                        _a = req.body, lokacija = _a.lokacija, kapacitet = _a.kapacitet;
                        filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                        rawData = fs_1.default.readFileSync(filePath, "utf-8");
                        db = JSON.parse(rawData);
                        index = db.parking.findIndex(function (p) { return p.id === id_4; });
                        if (index === -1) {
                            return [2 /*return*/, res.status(404).json({ poruka: "Parking nije pronađen" })];
                        }
                        latitude = db.parking[index].latitude;
                        longitude = db.parking[index].longitude;
                        if (!(lokacija && lokacija !== db.parking[index].lokacija)) return [3 /*break*/, 3];
                        return [4 /*yield*/, fetch("https://nominatim.openstreetmap.org/search?q=".concat(encodeURIComponent(lokacija + ", Belgrade, Serbia"), "&format=json&limit=1"), {
                                headers: {
                                    "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
                                }
                            })];
                    case 1:
                        geoRes = _b.sent();
                        return [4 /*yield*/, geoRes.json()];
                    case 2:
                        geoData = _b.sent();
                        if (geoData.length > 0) {
                            latitude = geoData[0].lat;
                            longitude = geoData[0].lon;
                        }
                        else {
                            console.warn("Adresa nije pronađena, koordinate nisu promenjene");
                            latitude = null;
                            longitude = null;
                        }
                        _b.label = 3;
                    case 3:
                        db.parking[index] = __assign(__assign({}, db.parking[index]), { lokacija: lokacija, kapacitet: kapacitet, latitude: latitude, longitude: longitude });
                        fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
                        res.json({ poruka: "Parking uspešno izmenjen", parking: db.parking[index] });
                        return [3 /*break*/, 5];
                    case 4:
                        err_4 = _b.sent();
                        console.error(err_4);
                        res.status(500).json({ poruka: "Greška pri izmeni parkinga" });
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        }); };
    }
    BikesController.prototype.generateBikeId = function (bikes) {
        var id = bikes.length + 1;
        while (bikes.some(function (b) { return b.id === id.toString().padStart(3, "0"); })) {
            id++;
        }
        return id.toString().padStart(3, "0");
    };
    BikesController.prototype.generateParkingId = function (parkings) {
        var id = parkings.length + 1;
        while (parkings.some(function (p) { return p.id === "p" + id.toString().padStart(3, "0"); })) {
            id++;
        }
        return id.toString().padStart(3, "0");
    };
    return BikesController;
}());
exports.BikesController = BikesController;
