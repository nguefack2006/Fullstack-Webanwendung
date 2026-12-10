import { wareneingangBuchen, warenausgangBuchen } from "../services/stock.service";
import { Request, Response } from 'express';

export async function buchenWareneingang(req: Request, res: Response) {
    try {
        const { produktId, menge } = req.body;
        const lagermitarbeiterId = req.session.lagermitarbeiterId;

        if (lagermitarbeiterId === undefined) {
            return res.status(401).json({
                error: 'Bitte zuerst anmelden'
            });
        }

        const warenbewegung = await wareneingangBuchen(produktId, lagermitarbeiterId, menge);

        res.status(201).json(warenbewegung);
    } catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                error: error.message
            });
        }
        return res.status(500).json({ error: 'Fehler beim Buchen des Wareneingangs' });
    }
}

export async function buchenWarenausgang(req: Request, res: Response) {
    try {
        const { produktId, menge } = req.body;
        const lagermitarbeiterId = req.session.lagermitarbeiterId;

        if (lagermitarbeiterId === undefined) {
            return res.status(401).json({
                error: 'Bitte zuerst anmelden'
            });
        }

        const warenbewegung = await warenausgangBuchen(produktId, lagermitarbeiterId, menge);

        res.status(201).json(warenbewegung);
    } catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                error: error.message
            });
        }
        return res.status(500).json({ error: 'Fehler beim Buchen des Warenausgangs' });
    }
}
