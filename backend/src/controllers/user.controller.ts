import express from "express";
import fs from "fs";
import path from "path";

export class UserController {

    login = async (req: express.Request, res: express.Response) => {
        try {
            const { korIme, lozinka } = req.body;

            const filePath = path.join(process.cwd(), "src/data/db.json");
            const rawData = fs.readFileSync(filePath, "utf-8");
            const db = JSON.parse(rawData);

            const korisnik = db.admin.username === korIme 
                ? db.admin
                : db.korisnici.find((k: any) => k.username === korIme);

            if (!korisnik) {
                return res.status(400).json({ poruka: "Korisničko ime ne postoji!" });
            }

            if (korisnik.password !== lozinka) {
                return res.status(400).json({ poruka: "Lozinka nije validna!" });
            }

            res.json({
                username: korisnik.username,
                imePrezime: korisnik.imePrezime,
                email: korisnik.email,
                telefon: korisnik.telefon,
                uloga: korisnik.uloga
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ poruka: "Greška pri prijavljivanju!" });
        }
    }

    register = async (req: express.Request, res: express.Response) => {
        try {
            const { imePrezime, telefon, email, korIme, lozinka, pol } = req.body;

            const filePath = path.join(process.cwd(), "src/data/db.json");
            const rawData = fs.readFileSync(filePath, "utf-8");
            const db = JSON.parse(rawData);

            // da li postoji korisnik sa istim username
            const postoji = db.korisnici.some((k: any) => k.username === korIme) || db.admin.username === korIme;
            if (postoji) {
                return res.status(400).json({ poruka: "Korisničko ime već postoji!" });
            }

            const noviKorisnik = {
                imePrezime,
                telefon,
                email,
                username: korIme,
                password: lozinka,
                pol, 
                uloga: "KORISNIK"
            };

            db.korisnici.push(noviKorisnik);

            fs.writeFileSync(filePath, JSON.stringify(db, null, 2), "utf-8");

            res.json({ poruka: "Registracija uspešna!", korisnik: noviKorisnik });

        } catch (err) {
            console.error(err);
            res.status(500).json({ poruka: "Greška pri registraciji!" });
        }
    };

    getUser = (req: express.Request, res: express.Response) => {
        const { username } = req.params;

        const filePath = path.join(process.cwd(), "src/data/db.json");
        const rawData = fs.readFileSync(filePath, "utf-8");
        const db = JSON.parse(rawData);

        let user = null;
        if (db.admin.username === username) user = db.admin;
        else user = db.korisnici.find((k: any) => k.username === username);

        if (!user) return res.status(404).json({ poruka: "Korisnik ne postoji" });

        res.json(user);
    };

    updateUser = (req: express.Request, res: express.Response) => {
        const { username } = req.params;
        const updatedData = req.body;

        const filePath = path.join(process.cwd(), "src/data/db.json");
        const rawData = fs.readFileSync(filePath, "utf-8");
        const db = JSON.parse(rawData);

        if (db.admin.username === username) {
            db.admin = { ...db.admin, ...updatedData };
        } else {
            const idx = db.korisnici.findIndex((k: any) => k.username === username);
            if (idx === -1) return res.status(404).json({ poruka: "Korisnik nije pronađen" });
            db.korisnici[idx] = { ...db.korisnici[idx], ...updatedData };
        }

        fs.writeFileSync(filePath, JSON.stringify(db, null, 2));
        res.json({ poruka: "Podaci uspešno sačuvani" });
    };

}
