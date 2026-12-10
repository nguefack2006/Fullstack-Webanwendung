import { DataTypes } from 'sequelize';
import { sequelize } from '../config/postgres';
import { Lagermitarbeiter } from './lagermitarbeiter.model';
import { Produkt } from './produkt.model';

const Warenbewegung = sequelize.define('warenbewegung', {
    bewegungId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },

    produktId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Produkt,
            key: 'produktId'
        },
        onDelete: 'RESTRICT'
    },

    lagermitarbeiterId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Lagermitarbeiter,
            key: 'lagermitarbeiterId'
        },
        onDelete: 'RESTRICT'
    },

    bewegungTyp: {
        type: DataTypes.ENUM('EINGANG', 'AUSGANG'),
        allowNull: false
    },

    menge: {
        type: DataTypes.DECIMAL(12, 3),
        allowNull: false,
        validate: {
            min: 0
        }
    },

    bewegungsDatum: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },

    bemerkung: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'warenbewegung',
    timestamps: false
});

export { Warenbewegung };
export async function getBewegungen(produktId: number) {
    return Warenbewegung.findAll({
        where: {
            produktId: produktId
        }
    });
}

