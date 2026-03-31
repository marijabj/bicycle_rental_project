import fs from "fs";
import path from "path";
import express from "express";

export class DashboardController {

  getStats = (req: express.Request, res: express.Response) => {
    try {
      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const bikes = db.bicikli || [];
      const problems = db.problemi || [];

      const ukupnoBicikala = bikes.length;
      const iznajmljeno = bikes.filter((b: any) => b.status === "Iznajmljen").length;
      const naOdrzavanju = bikes.filter((b: any) => b.status === "Popravka").length;
      const prijavljeniProblemi = problems.length;

      res.json({
        ukupnoBicikala,
        iznajmljeno,
        naOdrzavanju,
        prijavljeniProblemi
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Greška pri dashboard statistici" });
    }
  };
}
