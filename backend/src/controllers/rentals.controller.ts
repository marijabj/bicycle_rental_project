import express from "express";
import fs from "fs";
import path from "path";
import { upload } from "../middleware/multer";

export class RentalsController {

  getRentals = (req: express.Request, res: express.Response) => {
    try {
      const filePath = path.join(process.cwd(), "src/data/db.json");
      console.log("DB filePath:", filePath);
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const iznajmljivanja = Array.isArray(db.iznajmljivanja) ? db.iznajmljivanja : [];
      const korisnici = Array.isArray(db.korisnici) ? db.korisnici : [];
      const bicikli = Array.isArray(db.bicikli) ? db.bicikli : [];

      // detalji iznajmljivanja
      const rentalsDetailed = iznajmljivanja.map((r: any) => {
      const korisnik = korisnici.find((k: any) => k.username === r.korisnik);
      const bicikl = bicikli.find((b: any) => b.id === r.bicikl);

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
    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri učitavanju iznajmljivanja" });
    }
  };

  getUserHistory = (req: express.Request, res: express.Response) => {
    try {
      const username = req.params.username;

      const filePath = path.join(process.cwd(), "src/data/db.json");
      const dbRaw = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(dbRaw);

      const userHistory = db.iznajmljivanja.filter((r: { korisnik: string | string[]; }) => r.korisnik === username);
      res.json(userHistory);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Greška pri dohvatanju istorije" });
    }
  };

  startRental = (req: express.Request, res: express.Response) => {
    try {
      const { bikeId, username } = req.body;
      
      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      // provera bicikla
      const bikeIndex = db.bicikli.findIndex((b: any) => b.id === bikeId);
      if (bikeIndex === -1) return res.status(404).json({ message: "Bicikl nije pronađen" });
      if (db.bicikli[bikeIndex].status !== "Dostupan") 
        return res.status(400).json({ message: "Bicikl nije dostupan" });

      db.bicikli[bikeIndex].status = "Iznajmljen";

      // kapacitet parkinga sa kojeg je iznajmljen
      const parking = db.parking.find((p: any) => p.lokacija === db.bicikli[bikeIndex].lokacija);
      if (parking) {
        parking.kapacitet = Math.min(parking.kapacitet + 1, 10);
      }

      // id iznajmljivanja
      const rentalId = `r${((db.iznajmljivanja?.length || 0) + 1).toString().padStart(3, '0')}`;

      const now = new Date();
      const pocetak = `${now.getDate().toString().padStart(2,'0')}.${(now.getMonth()+1).toString().padStart(2,'0')}.${now.getFullYear()} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

      const newRental = {
        id: rentalId,
        korisnik: username,
        bicikl: bikeId,
        pocetak,
        kraj: null,
        cena: 0,
        slika: ""
      };

      if (!db.iznajmljivanja) db.iznajmljivanja = [];
      db.iznajmljivanja.push(newRental);

      fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

      res.json({ message: "Vožnja započeta", rental: newRental, bike: db.bicikli[bikeIndex] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Greška pri započinjanju vožnje" });
    }
  };

  finishRental = (req: express.Request, res: express.Response) => {
    try {
      const { id } = req.params;
      const { ukupnaCena, parkingId } = req.body;
      const file = req.file;

      const filePath = path.join(process.cwd(), "src/data/db.json");
      const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));

      const rental = db.iznajmljivanja.find((r: any) => r.id === id);
      if (!rental) return res.status(404).json({ message: "Rental not found" });

      const now = new Date();
      const kraj = `${now.getDate().toString().padStart(2,'0')}.${(now.getMonth()+1).toString().padStart(2,'0')}.${now.getFullYear()} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
      rental.kraj = kraj;
      rental.cena = ukupnaCena;

      if (file) {
        rental.slika = `/images/${file.filename}`; 
      }

      if (rental.bicikl) {
        const bike = db.bicikli.find((b: any) => b.id === rental.bicikl);
        if (bike) {
          bike.status = "Dostupan";

          const parking = db.parking.find((p: any) => p.id === parkingId);
          if (!parking) return res.status(404).json({ message: "Parking not found" });
          parking.kapacitet = Math.max(parking.kapacitet - 1, 0);

          bike.lokacija = parking.lokacija
          bike.latitude = parking.latitude
          bike.longitude = parking.longitude
        }
      }

      fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

      res.json({ message: "Vožnja završena", rental });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Greška pri završavanju iznajmljivanja" });
    }
  };

  getActiveRental = (req: express.Request, res: express.Response) => {
    try {
      const username = req.params.username;

      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const iznajmljivanja = db.iznajmljivanja || [];
      const korisnici = db.korisnici || [];
      const bicikli = db.bicikli || [];

      // aktivno iznajmljivanje
      const activeRental = iznajmljivanja.find((r: any) =>
        r.korisnik === username && r.kraj === null
      );

      if (!activeRental) {
        return res.json(null);
      }

      const korisnik = korisnici.find((k: any) => k.username === username);
      const bicikl = bicikli.find((b: any) => b.id === activeRental.bicikl);

      const detailedRental = {
        id: activeRental.id,
        username: activeRental.korisnik,
        bicikl: bicikl?.id || "",
        tipBicikla: bicikl?.tip || "",
        cenaPoSatu: bicikl?.cena || 0,
        pocetak: activeRental.pocetak
      };

      res.json(detailedRental);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Greška pri dohvatanju aktivnog iznajmljivanja" });
    }
  };

}
