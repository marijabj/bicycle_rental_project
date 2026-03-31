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
exports.UserController = void 0;
var fs_1 = __importDefault(require("fs"));
var path_1 = __importDefault(require("path"));
var UserController = /** @class */ (function () {
    function UserController() {
        var _this = this;
        this.login = function (req, res) { return __awaiter(_this, void 0, void 0, function () {
            var _a, korIme_1, lozinka, filePath, rawData, db, korisnik;
            return __generator(this, function (_b) {
                try {
                    _a = req.body, korIme_1 = _a.korIme, lozinka = _a.lozinka;
                    filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                    rawData = fs_1.default.readFileSync(filePath, "utf-8");
                    db = JSON.parse(rawData);
                    korisnik = db.admin.username === korIme_1
                        ? db.admin
                        : db.korisnici.find(function (k) { return k.username === korIme_1; });
                    if (!korisnik) {
                        return [2 /*return*/, res.status(400).json({ poruka: "Korisničko ime ne postoji!" })];
                    }
                    if (korisnik.password !== lozinka) {
                        return [2 /*return*/, res.status(400).json({ poruka: "Lozinka nije validna!" })];
                    }
                    res.json({
                        username: korisnik.username,
                        imePrezime: korisnik.imePrezime,
                        email: korisnik.email,
                        telefon: korisnik.telefon,
                        uloga: korisnik.uloga
                    });
                }
                catch (err) {
                    console.error(err);
                    res.status(500).json({ poruka: "Greška pri prijavljivanju!" });
                }
                return [2 /*return*/];
            });
        }); };
        this.register = function (req, res) { return __awaiter(_this, void 0, void 0, function () {
            var _a, imePrezime, telefon, email, korIme_2, lozinka, pol, filePath, rawData, db, postoji, noviKorisnik;
            return __generator(this, function (_b) {
                try {
                    _a = req.body, imePrezime = _a.imePrezime, telefon = _a.telefon, email = _a.email, korIme_2 = _a.korIme, lozinka = _a.lozinka, pol = _a.pol;
                    filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                    rawData = fs_1.default.readFileSync(filePath, "utf-8");
                    db = JSON.parse(rawData);
                    postoji = db.korisnici.some(function (k) { return k.username === korIme_2; }) || db.admin.username === korIme_2;
                    if (postoji) {
                        return [2 /*return*/, res.status(400).json({ poruka: "Korisničko ime već postoji!" })];
                    }
                    noviKorisnik = {
                        imePrezime: imePrezime,
                        telefon: telefon,
                        email: email,
                        username: korIme_2,
                        password: lozinka,
                        pol: pol,
                        uloga: "KORISNIK"
                    };
                    db.korisnici.push(noviKorisnik);
                    fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2), "utf-8");
                    res.json({ poruka: "Registracija uspešna!", korisnik: noviKorisnik });
                }
                catch (err) {
                    console.error(err);
                    res.status(500).json({ poruka: "Greška pri registraciji!" });
                }
                return [2 /*return*/];
            });
        }); };
        this.getUser = function (req, res) {
            var username = req.params.username;
            var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
            var rawData = fs_1.default.readFileSync(filePath, "utf-8");
            var db = JSON.parse(rawData);
            var user = null;
            if (db.admin.username === username)
                user = db.admin;
            else
                user = db.korisnici.find(function (k) { return k.username === username; });
            if (!user)
                return res.status(404).json({ poruka: "Korisnik ne postoji" });
            res.json(user);
        };
        this.updateUser = function (req, res) {
            var username = req.params.username;
            var updatedData = req.body;
            var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
            var rawData = fs_1.default.readFileSync(filePath, "utf-8");
            var db = JSON.parse(rawData);
            if (db.admin.username === username) {
                db.admin = __assign(__assign({}, db.admin), updatedData);
            }
            else {
                var idx = db.korisnici.findIndex(function (k) { return k.username === username; });
                if (idx === -1)
                    return res.status(404).json({ poruka: "Korisnik nije pronađen" });
                db.korisnici[idx] = __assign(__assign({}, db.korisnici[idx]), updatedData);
            }
            fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
            res.json({ poruka: "Podaci uspešno sačuvani" });
        };
    }
    return UserController;
}());
exports.UserController = UserController;
