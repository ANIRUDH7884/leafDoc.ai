import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './db.js';
import plantRoutes from './route.js';

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/plants', plantRoutes);

app.get('/', (req, res) => {
  res.send('LeafDoc.ai API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));