import { DataType, DataTypes } from "sequelize"
import { sequelize } from "../config/postgres"

const Lagermitarbeiter = sequelize.define('lagermitarbeiter', {
    lagermitarbeiterId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    lagermitarbeiterVorname: {
        type: DataTypes.STRING,
        allowNull: false
    },
    lagermitarbeiterNachname: {
        type: DataTypes.STRING,
        allowNull: false
    },
    lagermitarbeiterEmail: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    lagermitarbeiterGeburtsdatum: {
        type: DataTypes.DATE,
        allowNull: true
    },
    lagermitarbeiterRolle: {
        type: DataTypes.ENUM('LAGERVERWALTER', 'LAGERASSISTENT'),
        allowNull: false
    },
    lagermitarbeiterPasswortHash: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'lagermitarbeiter',
    indexes: [
        {
            name: 'unique_lagerverwalter',
            unique: true,
            fields: ['lagermitarbeiterRolle'],
            where: { lagermitarbeiterRolle: 'LAGERVERWALTER' }
        }
    ]
});


export function createLagermitarbeiter(daten: {
    lagermitarbeiterVorname: string;
    lagermitarbeiterNachname: string;
    lagermitarbeiterEmail: string;
    lagermitarbeiterPasswortHash: string;
    lagermitarbeiterRolle: 'LAGERVERWALTER' | 'LAGERASSISTENT';
    lagermitarbeiterGeburtsdatum?: Date;
}) {
    return Lagermitarbeiter.create({
        lagermitarbeiterVorname: daten.lagermitarbeiterVorname,
        lagermitarbeiterNachname: daten.lagermitarbeiterNachname,
        lagermitarbeiterEmail: daten.lagermitarbeiterEmail,
        lagermitarbeiterPasswortHash: daten.lagermitarbeiterPasswortHash,
        lagermitarbeiterRolle: daten.lagermitarbeiterRolle,
        lagermitarbeiterGeburtsdatum: daten.lagermitarbeiterGeburtsdatum
    });
}
export function getLagermitarbeiterByEmail(lagermitarbeiterEmail: string) {
    return Lagermitarbeiter.findOne({
        where: { lagermitarbeiterEmail }
    });
}

export function getLagermitarbeiterById(lagermitarbeiterId: number) {
    return Lagermitarbeiter.findByPk(lagermitarbeiterId, {
        attributes: [
            'lagermitarbeiterId',
            'lagermitarbeiterVorname',
            'lagermitarbeiterNachname',
            'lagermitarbeiterEmail',
            'lagermitarbeiterRolle'
        ]
    });
}
export { Lagermitarbeiter };