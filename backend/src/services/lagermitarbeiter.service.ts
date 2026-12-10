import bcrypt from 'bcrypt';
import { Lagermitarbeiter, createLagermitarbeiter } from '../models/lagermitarbeiter.model';

type NeuesKonto = {
    lagermitarbeiterVorname: string;
    lagermitarbeiterNachname: string;
    lagermitarbeiterEmail: string;
    lagermitarbeiterPasswort: string;
};

type LagermitarbeiterRolle = 'LAGERVERWALTER' | 'LAGERASSISTENT';

export class LagerverwalterExistiertError extends Error {
    constructor() {
        super(
            'Ein Lagerverwalterkonto existiert bereits. Bitte melden Sie sich an.'
        );

        this.name = 'LagerverwalterExistiertError';
    }
}

export async function erstelleLagermitarbeiterKonto(
    daten: NeuesKonto,
    rolle: LagermitarbeiterRolle
) {
    if (rolle === 'LAGERVERWALTER') {
        const vorhandenerLagerverwalter = await Lagermitarbeiter.findOne({
            where: { lagermitarbeiterRolle: 'LAGERVERWALTER' },
            attributes: ['lagermitarbeiterId']
        });

        if (vorhandenerLagerverwalter) {
            throw new LagerverwalterExistiertError();
        }
    }

    const lagermitarbeiterPasswortHash = await bcrypt.hash(
        daten.lagermitarbeiterPasswort,
        12
    );

    const lagermitarbeiter = await createLagermitarbeiter({
        lagermitarbeiterVorname: daten.lagermitarbeiterVorname.trim(),
        lagermitarbeiterNachname: daten.lagermitarbeiterNachname.trim(),
        lagermitarbeiterEmail: daten.lagermitarbeiterEmail.trim(),
        lagermitarbeiterPasswortHash,
        lagermitarbeiterRolle: rolle
    });

    return lagermitarbeiter.get('lagermitarbeiterId');
}