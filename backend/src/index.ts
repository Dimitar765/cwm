import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { config } from './config/index.js';
import routes from './routes/index.js';

const app: Express = express();
const upload = multer({ dest: path.join(process.cwd(), 'uploads') });

app.use(cors());
app.use(express.json());
app.use(upload.single('file'));

app.use('/api', routes);

app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'ChatWithMe API' });
});

app.listen(config.PORT, () => {
  console.log(`Server running on port ${config.PORT}`);
});

export default app;
