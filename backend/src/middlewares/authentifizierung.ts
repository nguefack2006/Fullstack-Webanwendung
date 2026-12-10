import type { Request, Response, NextFunction } from 'express';
import { getLagermitarbeiterById } from '../models/lagermitarbeiter.model';

export async function loadLagermitarbeiter(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const lagermitarbeiterId = req.session.lagermitarbeiterId;

    if (lagermitarbeiterId === undefined) {
        next();
        return;
    }

    try {
        const lagermitarbeiter = await getLagermitarbeiterById(lagermitarbeiterId);

        if (lagermitarbeiter) {
            res.locals.lagermitarbeiter = lagermitarbeiter.get({ plain: true });
        }

        next();
    } catch (error) {
        next(error);
    }
}
