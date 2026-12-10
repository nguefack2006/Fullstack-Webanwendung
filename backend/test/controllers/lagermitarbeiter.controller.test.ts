import { describe, expect, it, jest } from '@jest/globals';
import type { Request, Response } from 'express';

const getLagermitarbeiterByEmail = jest.fn<(email: string) => Promise<unknown>>();
const compare = jest.fn<(passwort: string, hash: string) => Promise<boolean>>();

jest.doMock('../../src/models/lagermitarbeiter.model', () => ({
    getLagermitarbeiterByEmail
}));

jest.doMock('bcrypt', () => ({
    __esModule: true,
    default: { compare }
}));

const { handleLogin } =
    require('../../src/controllers/lagermitarbeiter.controller') as
        typeof import('../../src/controllers/lagermitarbeiter.controller');

describe('LagermitarbeiterController', () => {
    it('meldet den Lagermitarbeiter an und speichert seine ID in der Sitzung', async () => {
        const profil = {
            lagermitarbeiterId: 1,
            lagermitarbeiterVorname: 'Test',
            lagermitarbeiterNachname: 'Verwalter',
            lagermitarbeiterEmail: 'test@example.test',
            lagermitarbeiterRolle: 'LAGERVERWALTER'
        };

        const konto: Record<string, unknown> = {
            ...profil,
            lagermitarbeiterPasswortHash: 'simulierter-hash'
        };

        getLagermitarbeiterByEmail.mockResolvedValue({
            get: (feld: string) => konto[feld]
        });
        compare.mockResolvedValue(true);

        const session = {
            lagermitarbeiterId: undefined as number | undefined,
            regenerate: jest.fn((fertig: () => void) => {
                session.lagermitarbeiterId = undefined;
                fertig();
            }),
            save: jest.fn((fertig: () => void) => {
                expect(session.lagermitarbeiterId).toBe(1);
                fertig();
            })
        };

        const request = {
            body: {
                lagermitarbeiterEmail: profil.lagermitarbeiterEmail,
                lagermitarbeiterPasswort: 'test-passwort'
            },
            session
        };

        const response = {
            status: jest.fn(),
            json: jest.fn()
        };
        response.status.mockReturnValue(response);

        await handleLogin(
            request as unknown as Request,
            response as unknown as Response
        );

        expect(getLagermitarbeiterByEmail).toHaveBeenCalledWith(profil.lagermitarbeiterEmail);
        expect(compare).toHaveBeenCalledWith('test-passwort', 'simulierter-hash');
        expect(session.regenerate).toHaveBeenCalledTimes(1);
        expect(session.save).toHaveBeenCalledTimes(1);
        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith({
            message: 'Erfolgreich angemeldet.',
            lagermitarbeiter: profil
        });
    });
});