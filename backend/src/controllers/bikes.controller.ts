import express from "express";
import fs from "fs";
import path from "path";
import QRCode from "qrcode";

export class BikesController {

  generateBikeId(bikes: any[]) {
    let id = bikes.length + 1;

    while (bikes.some(b => b.id === id.toString().padStart(3, "0"))) {
      id++;
    }

    return id.toString().padStart(3, "0");
  }

  getBikes = (req: express.Request, res: express.Response) => {
    try {
      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);
      
      res.json(db.bicikli);
    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri učitavanju bicikala" });
    }
  };

  addBike = async (req: express.Request, res: express.Response) => {
    try {
      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const adresa = req.body.lokacija;

      // izracunavanje koordinata
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(adresa + ", Belgrade, Serbia")}&format=json&limit=1`,
        {
          headers: {
            "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
          }
        }
      );
      const geoData = await geoRes.json();

      let latitude = null;
      let longitude = null;

      if (geoData.length > 0) {
        latitude = geoData[0].lat;
        longitude = geoData[0].lon;
      } else {
        console.warn("Adresa nije pronađena, koordinate nisu dodate");
      }

      const noviBicikl = {
        id: this.generateBikeId(db.bicikli),
        lokacija: adresa,
        tip: req.body.tip,
        cena: req.body.cena,
        status: req.body.status,
        latitude,
        longitude,
        qrCode: ""
      };

      const qrText = JSON.stringify({
        bikeId: noviBicikl.id,
        action: "reserve"
      });

      noviBicikl.qrCode = await QRCode.toDataURL(qrText);

      db.bicikli.push(noviBicikl);

      fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

      res.json({ poruka: "Bicikl dodat", bicikl: noviBicikl });

    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri dodavanju bicikla" });
    }
  };

  getBikeById = (req: express.Request, res: express.Response) => {
    try {
      const { id } = req.params;

      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const bike = db.bicikli.find((b: any) => b.id === id);

      if (!bike) {
        return res.status(404).json({ poruka: "Bicikl nije pronađen" });
      }

      res.json(bike);
    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri dohvaćanju bicikla" });
    }
  };

  updateBike = async (req: express.Request, res: express.Response) => {
    try {
      const { id } = req.params;
      const { lokacija, tip, cena, status } = req.body;

      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const index = db.bicikli.findIndex((b: any) => b.id === id);

      if (index === -1) {
        return res.status(404).json({ poruka: "Bicikl nije pronađen" });
      }

      let latitude = db.bicikli[index].latitude;
      let longitude = db.bicikli[index].longitude;

      // izracunavanje novih koordinata
      if (lokacija && lokacija !== db.bicikli[index].lokacija) {
        const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(lokacija + ", Belgrade, Serbia")}&format=json&limit=1`,
        {
          headers: {
            "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
          }
        }
      );
        const geoData = await geoRes.json();

        if (geoData.length > 0) {
          latitude = geoData[0].lat;
          longitude = geoData[0].lon;
        } else {
          console.warn("Adresa nije pronađena, koordinate nisu promenjene");
          latitude = null;
          longitude = null;
        }
      }

      let qrCode = db.bicikli[index].qrCode;

      if (!qrCode) {
        const qrText = JSON.stringify({
          bikeId: id,
          action: "reserve"
        });

        qrCode = await QRCode.toDataURL(qrText)
      }

      db.bicikli[index] = {
        ...db.bicikli[index],
        lokacija,
        tip,
        cena,
        status,
        latitude,
        longitude,
        qrCode
      };

      fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

      res.json({ poruka: "Bicikl uspešno izmenjen", bicikl: db.bicikli[index] });

    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri izmeni bicikla" });
    }
  };

  generateParkingId(parkings: any[]) {
    let id = parkings.length + 1;

    while (parkings.some(p => p.id === "p" +id.toString().padStart(3, "0"))) {
      id++;
    }

    return id.toString().padStart(3, "0");
  }

  getParkings = (req: express.Request, res: express.Response) => {
    try {
      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const availableParkings = db.parking.filter((p: any) => p.kapacitet > 0);

      res.json(availableParkings);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Greška pri učitavanju parkinga" });
    }
  };

  getParkingById = (req: express.Request, res: express.Response) => {
    try {
      const id = req.params.id;

      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const parking = db.parking.find((p: any) => p.id === id);

      if (!parking) {
        return res.status(404).json({ message: "Parking nije pronađen" });
      }

      res.json(parking);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Greška servera" });
    }
  };

  addParking = async (req: express.Request, res: express.Response) => {
    try {
      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const adresa = req.body.lokacija;

      // izracunavanje koordinata
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(adresa + ", Belgrade, Serbia")}&format=json&limit=1`,
        {
          headers: {
            "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
          }
        }
      );
      const geoData = await geoRes.json();

      let latitude = null;
      let longitude = null;

      if (geoData.length > 0) {
        latitude = geoData[0].lat;
        longitude = geoData[0].lon;
      } else {
        console.warn("Adresa nije pronađena, koordinate nisu dodate");
      }

      const noviParking = {
        id: "p" + this.generateParkingId(db.parking),
        lokacija: adresa,
        kapacitet: req.body.kapacitet,
        latitude,
        longitude,
      };

      db.parking.push(noviParking);

      fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

      res.json({ poruka: "Parking dodat", parking: noviParking });

    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri dodavanju parkinga" });
    }
  };

  updateParking = async (req: express.Request, res: express.Response) => {
    try {
      const { id } = req.params;
      const { lokacija, kapacitet } = req.body;

      const filePath = path.join(process.cwd(), "src/data/db.json");
      const rawData = fs.readFileSync(filePath, "utf-8");
      const db = JSON.parse(rawData);

      const index = db.parking.findIndex((p: any) => p.id === id);

      if (index === -1) {
        return res.status(404).json({ poruka: "Parking nije pronađen" });
      }

      let latitude = db.parking[index].latitude;
      let longitude = db.parking[index].longitude;

      // izracunavanje novih koordinata
      if (lokacija && lokacija !== db.parking[index].lokacija) {
        const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(lokacija + ", Belgrade, Serbia")}&format=json&limit=1`,
        {
          headers: {
            "User-Agent": "BikeRentalApp/1.0 (mbjelanovic17@gmail.com)"
          }
        }
      );
        const geoData = await geoRes.json();

        if (geoData.length > 0) {
          latitude = geoData[0].lat;
          longitude = geoData[0].lon;
        } else {
          console.warn("Adresa nije pronađena, koordinate nisu promenjene");
          latitude = null;
          longitude = null;
        }
      }

      db.parking[index] = {
        ...db.parking[index],
        lokacija,
        kapacitet,
        latitude,
        longitude
      };

      fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

      res.json({ poruka: "Parking uspešno izmenjen", parking: db.parking[index] });

    } catch (err) {
      console.error(err);
      res.status(500).json({ poruka: "Greška pri izmeni parkinga" });
    }
  };

}
