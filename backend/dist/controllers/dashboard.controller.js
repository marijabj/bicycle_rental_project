"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
var fs_1 = __importDefault(require("fs"));
var path_1 = __importDefault(require("path"));
var DashboardController = /** @class */ (function () {
    function DashboardController() {
        this.getStats = function (req, res) {
            try {
                var filePath = path_1.default.join(process.cwd(), "src/data/db.json");
                var rawData = fs_1.default.readFileSync(filePath, "utf-8");
                var db = JSON.parse(rawData);
                var bikes = db.bicikli || [];
                var problems = db.problemi || [];
                var ukupnoBicikala = bikes.length;
                var iznajmljeno = bikes.filter(function (b) { return b.status === "Iznajmljen"; }).length;
                var naOdrzavanju = bikes.filter(function (b) { return b.status === "Popravka"; }).length;
                var prijavljeniProblemi = problems.length;
                res.json({
                    ukupnoBicikala: ukupnoBicikala,
                    iznajmljeno: iznajmljeno,
                    naOdrzavanju: naOdrzavanju,
                    prijavljeniProblemi: prijavljeniProblemi
                });
            }
            catch (err) {
                console.error(err);
                res.status(500).json({ message: "Greška pri dashboard statistici" });
            }
        };
    }
    return DashboardController;
}());
exports.DashboardController = DashboardController;
