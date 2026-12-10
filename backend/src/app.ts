import  express , {Request , Response} from 'express';
import { createReadinessHandler } from './controllers/readiness.controller';
import { sequelize } from './config/postgres';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './config/swagger';
import lagermitarbeiterRoutes from './routes/lagermitarbeiter.routes';
import produktRoutes from './routes/produkt.route';
import stockRoutes from './routes/stock.route';
import warenbewegungRoutes from './routes/warenbewegung.route';
import statistikRoutes from './routes/statistik.route';
import { sessionMiddleware } from './config/session';
import { loadLagermitarbeiter } from './middlewares/authentifizierung';
import journalRoutes from './routes/journal.route';
const app = express(); 

app.get('/api/ready', createReadinessHandler(() => sequelize.authenticate()));

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    swaggerOptions: { defaultModelsExpandDepth: -1 }
}),
);
app.use(express.json()); 

app.use(sessionMiddleware);
app.use(loadLagermitarbeiter);

app.use('/api', lagermitarbeiterRoutes);
app.use('/api/products', produktRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/products', warenbewegungRoutes);
app.use('/api/products', statistikRoutes);
app.use('/api/journal',journalRoutes);
app.get('/', (req: Request, res: Response)=> {res.send ('Hello Wold !');
    
});



export default app;

