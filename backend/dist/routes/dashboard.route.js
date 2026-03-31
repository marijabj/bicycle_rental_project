"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = __importDefault(require("express"));
var dashboard_controller_1 = require("../controllers/dashboard.controller");
var router = express_1.default.Router();
var controller = new dashboard_controller_1.DashboardController();
router.get("/stats", controller.getStats);
exports.default = router;
