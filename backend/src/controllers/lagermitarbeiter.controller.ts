import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { getLagermitarbeiterByEmail } from '../models/lagermitarbeiter.model';
import {erstelleLagermitarbeiterKonto,LagerverwalterExistiertError} from '../services/lagermitarbeiter.service';
import { UniqueConstraintError, ValidationError } from 'sequelize';
import { eventBus } from '../events/event.bus';

export async function handleLogin(
    req: Request,
    res: Response
): Promise<void> {
    const { lagermitarbeiterEmail, lagermitarbeiterPasswort } = req.body ?? {};

    if (
        typeof lagermitarbeiterEmail !== 'string' ||
        !lagermitarbeiterEmail.trim() ||
        typeof lagermitarbeiterPasswort !== 'string' ||
        !lagermitarbeiterPasswort
    ) {
        res.status(400).json({
            message: 'Bitte E-Mail-Adresse und Passwort eingeben.'
        });
        return;
    }

    const lagermitarbeiter = await getLagermitarbeiterByEmail(lagermitarbeiterEmail.trim());

    if (!lagermitarbeiter) {
        res.status(401).json({
            message: 'Ungültige Anmeldedaten.'
        });
        return;
    }

    const passwortHash = lagermitarbeiter.get('lagermitarbeiterPasswortHash');

    if (typeof passwortHash !== 'string') {
        throw new Error('Passwort-Hash des Lagermitarbeiters fehlt.');
    }

    const passwortIstGueltig = await bcrypt.compare(
        lagermitarbeiterPasswort,
        passwortHash
    );

    if (!passwortIstGueltig) {
        res.status(401).json({
            message: 'Ungültige Anmeldedaten.'
        });
        return;
    }

    const lagermitarbeiterId = lagermitarbeiter.get('lagermitarbeiterId');

    if (typeof lagermitarbeiterId !== 'number') {
        throw new Error('Ungültige Lagermitarbeiter-ID.');
    }

    await new Promise<void>((resolve, reject) => {
        req.session.regenerate((error) => {
            if (error) {
                reject(error);
                return;
            }

            resolve();
        });
    });

    req.session.lagermitarbeiterId = lagermitarbeiterId;

    await new Promise<void>((resolve, reject) => {
        req.session.save((error) => {
            if (error) {
                reject(error);
                return;
            }

            resolve();
        });
    });

    eventBus.emit("LagermitarbeiterAngemeldet", {
        eventTyp: "LAGERMITARBEITER_ANGEMELDET",
        lagermitarbeiterId,
        lagermitarbeiterNachname: lagermitarbeiter.get("lagermitarbeiterNachname")
    });
    res.status(200).json({
        message: 'Erfolgreich angemeldet.',
        lagermitarbeiter: {
            lagermitarbeiterId,
            lagermitarbeiterVorname: lagermitarbeiter.get('lagermitarbeiterVorname'),
            lagermitarbeiterNachname: lagermitarbeiter.get('lagermitarbeiterNachname'),
            lagermitarbeiterEmail: lagermitarbeiter.get('lagermitarbeiterEmail'),
            lagermitarbeiterRolle: lagermitarbeiter.get('lagermitarbeiterRolle')
        }
    });
}

export function handleLogout(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    const lagermitarbeiter = res.locals.lagermitarbeiter;
    req.session.destroy((error) => {
        if (error) {
            next(error);
            return;
        }

        res.clearCookie('lager.sid', {
            path: '/',
            httpOnly: true,
            secure: false,
            sameSite: 'lax'
        });
        
        if (lagermitarbeiter) {
            eventBus.emit("LagermitarbeiterAbgemeldet", {
                eventTyp: "LAGERMITARBEITER_ABGEMELDET",
                lagermitarbeiterId: lagermitarbeiter.lagermitarbeiterId,
                lagermitarbeiterNachname: lagermitarbeiter.lagermitarbeiterNachname
            });
        }

        res.status(200).json({
            message: 'Erfolgreich abgemeldet.'
        });
    });
}

export async function handleRegisterLagerverwalter(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const {
        lagermitarbeiterVorname,
        lagermitarbeiterNachname,
        lagermitarbeiterEmail,
        lagermitarbeiterPasswort
    } = req.body ?? {};


    const texte = [
        lagermitarbeiterVorname,
        lagermitarbeiterNachname,
        lagermitarbeiterEmail
    ];

    if (
        texte.some(
            text => typeof text !== 'string' ||
                !text.trim() ||
                text.trim().length > 255
        )
    ) {
        res.status(400).json({
            message: 'Bitte Vorname, Nachname und E-Mail-Adresse angeben.'
        });
        return;
    }

    if (
        typeof lagermitarbeiterPasswort !== 'string' ||
        !lagermitarbeiterPasswort.trim() ||
        Buffer.byteLength(lagermitarbeiterPasswort, 'utf8') > 72
    ) {
        res.status(400).json({
            message: 'Ungültiges Passwort.'
        });
        return;
    }

    try {
        const neueLagermitarbeiterId = await erstelleLagermitarbeiterKonto({
            lagermitarbeiterVorname,
            lagermitarbeiterNachname,
            lagermitarbeiterEmail,
            lagermitarbeiterPasswort
        }, 'LAGERVERWALTER');

        eventBus.emit("Verwalterregistriert", {
            eventTyp: "VERWALTER_REGISTRIERT",
            lagermitarbeiterId: neueLagermitarbeiterId,
            lagermitarbeiterNachname: lagermitarbeiterNachname.trim()
        });
        res.status(201).json({
            message: 'Konto erfolgreich erstellt.',
            lagermitarbeiterId: neueLagermitarbeiterId
        });

        

    } catch (error) {
        if (error instanceof LagerverwalterExistiertError) {
            res.status(409).json({
                message: error.message
            });
            return;
        }
        if (error instanceof UniqueConstraintError) {
            res.status(409).json({
                message: 'Lagermitarbeiter-ID oder E-Mail-Adresse bereits vergeben.'
            });
            return;
        }
        if (
            error instanceof ValidationError &&
            error.errors.some(eintrag => eintrag.path === 'lagermitarbeiterEmail')
        ) {
            res.status(400).json({ message: 'Ungültige E-Mail-Adresse.' });
            return;
        }

        next(error);
    }
}

export async function handleCreateLagerassistent(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const lagermitarbeiter = res.locals.lagermitarbeiter;

    if (!lagermitarbeiter) {
        res.status(401).json({
            message: 'Bitte anmelden.'
        });
        return;
    }

    if (lagermitarbeiter.lagermitarbeiterRolle !== 'LAGERVERWALTER') {
        res.status(403).json({
            message: 'Keine Berechtigung.'
        });
        return;
    }

    const {
        lagermitarbeiterVorname,
        lagermitarbeiterNachname,
        lagermitarbeiterEmail,
        lagermitarbeiterPasswort
    } = req.body ?? {};


    const texte = [
        lagermitarbeiterVorname,
        lagermitarbeiterNachname,
        lagermitarbeiterEmail
    ];

    if (
        texte.some(
            text => typeof text !== 'string' ||
                !text.trim() ||
                text.trim().length > 255
        )
    ) {
        res.status(400).json({
            message: 'Bitte Vorname, Nachname und E-Mail-Adresse angeben.'
        });
        return;
    }

    if (
        typeof lagermitarbeiterPasswort !== 'string' ||
        !lagermitarbeiterPasswort.trim() ||
        Buffer.byteLength(lagermitarbeiterPasswort, 'utf8') > 72
    ) {
        res.status(400).json({
            message: 'Ungültiges Passwort.'
        });
        return;
    }

    try {
        const neueLagermitarbeiterId = await erstelleLagermitarbeiterKonto({
            lagermitarbeiterVorname,
            lagermitarbeiterNachname,
            lagermitarbeiterEmail,
            lagermitarbeiterPasswort
        }, 'LAGERASSISTENT');

         eventBus.emit("Assistentregistriert", {
            eventTyp: "ASSISTENT_REGISTRIERT",
            lagermitarbeiterId: neueLagermitarbeiterId,
            lagermitarbeiterNachname: lagermitarbeiterNachname.trim()
        });

        res.status(201).json({
            message: 'Lagerassistent erfolgreich erstellt.',
            lagermitarbeiterId: neueLagermitarbeiterId
        });
    } catch (error) {
        if (error instanceof UniqueConstraintError) {
            res.status(409).json({
                message: 'Lagermitarbeiter-ID oder E-Mail-Adresse bereits vergeben.'
            });
            return;
        }
        if (
            error instanceof ValidationError &&
            error.errors.some(eintrag => eintrag.path === 'lagermitarbeiterEmail')
        ) {
            res.status(400).json({ message: 'Ungültige E-Mail-Adresse.' });
            return;
        }

        next(error);
    }
}