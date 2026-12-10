
import { Produkt } from "../models/produkt.model";
import { Lagermitarbeiter } from "../models/lagermitarbeiter.model";
import { Warenbewegung } from "../models/warenbewegung.model";
import { sequelize } from "../config/postgres";
import { eventBus } from "../events/event.bus";

export async function wareneingangBuchen(
    produktId: number,
    lagermitarbeiterId: number,
    menge: number
) {

    console.log("[WARENEINGANG] Gestartet", {
        produktId,
        menge
    });


    if (!Number.isInteger(produktId) || produktId <= 0) {
        throw new Error("Ungültige Produkt-ID");
    }


    if (!Number.isFinite(menge) || menge <= 0) {
        throw new Error("Ungültige Menge");
    }

    const warenbewegung = await sequelize.transaction(async (transaction) => {

        const produkt = await Produkt.findByPk(produktId, { transaction });

        if (!produkt) {
            throw new Error("Produkt nicht gefunden");
        }

        const lagermitarbeiter = await Lagermitarbeiter.findByPk(lagermitarbeiterId, { transaction });

        if (!lagermitarbeiter) {
            throw new Error("Lagermitarbeiter nicht gefunden");
        }

        await produkt.increment("produktMenge", { by: menge, transaction });

        const warenbewegung = await Warenbewegung.create({
            produktId,
            lagermitarbeiterId,
            bewegungTyp: "EINGANG",
            menge
        }, { transaction });

        return warenbewegung;
    });
    console.log("[WARENEINGANG] COMMIT erfolgreich", {
        produktId,
        menge
    });


    eventBus.emit("WarenbewegungErfasst", {
        eventTyp: "WARENEINGANG",
        produktId,
        lagermitarbeiterId,
        menge
    });

    console.log("[WARENEINGANG] Journal-Event veröffentlicht");

    return warenbewegung;
}

export async function warenausgangBuchen(
    produktId: number,
    lagermitarbeiterId: number,
    menge: number
) {

    console.log("[WARENAUSGANG] Buchung gestartet", {
        produktId,
        lagermitarbeiterId,
        menge
    });

    if (!Number.isInteger(produktId) || produktId <= 0) {
        throw new Error("Ungültige Produkt-ID");
    }


    if (!Number.isFinite(menge) || menge <= 0) {
        throw new Error("Ungültige Menge");
    }

    const warenbewegung = await sequelize.transaction(async (transaction) => {

        const produkt = await Produkt.findByPk(produktId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!produkt) {
            throw new Error("Produkt nicht gefunden");
        }

        const lagermitarbeiter = await Lagermitarbeiter.findByPk(lagermitarbeiterId, { transaction });

        if (!lagermitarbeiter) {
            throw new Error("Lagermitarbeiter nicht gefunden");
        }

        if (Number(produkt.get("produktMenge")) < menge) {
            console.warn("[WARENAUSGANG] Nicht genügend Bestand", {
                produktId,
                menge,
                angefordert: menge
            });
            throw new Error("Nicht genügend Lagerbestand");
        }

        await produkt.decrement("produktMenge", { by: menge, transaction });

        const warenbewegung = await Warenbewegung.create({
            produktId,
            lagermitarbeiterId,
            bewegungTyp: "AUSGANG",
            menge
        }, { transaction });

        return warenbewegung;
    });

    console.log("[WARENAUSGANG] COMMIT erfolgreich", {
        produktId,
        menge
    });

    eventBus.emit("WarenbewegungErfasst", {
        eventTyp: "WARENAUSGANG",
        produktId,
        lagermitarbeiterId,
        menge
    });

    console.log("[WARENAUSGANG] Journal-Event veröffentlicht");

    return warenbewegung;
}
