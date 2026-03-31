"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProblemsController = void 0;
var fs_1 = __importDefault(require("fs"));
var path_1 = __importDefault(require("path"));
var ProblemsController = /** @class */ (function () {
    function ProblemsController() {
        this.getProblems = function (req, res) {
            try {
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                res.json(db.problemi);
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ poruka: "Greška pri učitavanju problema" });
            }
        };
        this.processProblem = function (req, res) {
            var _a = req.body, biciklId = _a.biciklId, action = _a.action;
            var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
            var rawData = fs_1.default.readFileSync(filePath, "utf-8");
            var db = JSON.parse(rawData);
            var bike = db.bicikli.find(function (b) { return b.id === biciklId; });
            var problem = db.problemi.find(function (p) { return p.bicikl === biciklId; });
            if (!bike || !problem) {
                return res.status(404).json({ message: "Bicikl ili problem ne postoji" });
            }
            if (action === "maintenance") {
                bike.status = "Popravka";
                problem.status = "U obradi";
            }
            if (action === "disable") {
                bike.status = "Nedostupan";
                problem.status = "U obradi";
            }
            if (action === "resolved") {
                bike.status = "Dostupan";
                problem.status = "Reseno";
            }
            fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
            res.json({ message: "OK" });
        };
        this.addProblem = function (req, res) {
            var _a = req.body, bicikl = _a.bicikl, korisnik = _a.korisnik, opis = _a.opis;
            var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
            var db = JSON.parse(fs_1.default.readFileSync(filePath, "utf-8"));
            var slike = req.files
                ? req.files.map(function (f) { return "/images/".concat(f.filename); })
                : [];
            var newProblem = {
                id: "p" + Date.now(),
                bicikl: bicikl,
                korisnik: korisnik,
                status: "Novi",
                opis: opis,
                slike: slike
            };
            db.problemi.push(newProblem);
            fs_1.default.writeFileSync(filePath, JSON.stringify(db, null, 2));
            res.json({ poruka: "Problem dodat", problem: newProblem });
        };
    }
    return ProblemsController;
}());
exports.ProblemsController = ProblemsController;
