import express from "express";
import fs from "fs";
import path from "path";

export class ProblemsController {

  getProblems = (req: express.Request, res: express.Response) => {
    try {
      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      res.json(db.problemi);
    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri učitavanju problema" });
    }
  };

  processProblem = (req: express.Request, res: express.Response) => {
    const { biciklId, action } = req.body;

    const filePath = path.join(process.cwd(), "src/data/db.json");
    const rawData = fs.readFileSync(filePath, "utf-8");
    const db = JSON.parse(rawData);

    const bike = db.bicikli.find((b: { id: any; }) => b.id === biciklId);
    const problem = db.problemi.find((p: { bicikl: any; }) => p.bicikl === biciklId);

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

    fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

    res.json({ message: "OK" });
  };

  addProblem = (req: express.Request, res: express.Response) => {
    const { bicikl, korisnik, opis } = req.body;

    const filePath = path.join(process.cwd(), "src/data/db.json");
    const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    const slike = req.files
      ? (req.files as Express.Multer.File[]).map(f => `/images/${f.filename}`)
      : [];

    const newProblem = {
      id: "p" + Date.now(),
      bicikl,
      korisnik,
      status: "Novi",
      opis,
      slike
    };

    db.problemi.push(newProblem);
    fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

    res.json({ poruka: "Problem dodat", problem: newProblem });
  };

}
