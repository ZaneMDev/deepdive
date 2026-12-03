import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import userRoutes from './routes/user.routes';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/', (_req, res) => {
    res.json({
        status: 'success',
        message: 'Backend API is running smoothly',
        environment: 'development',
        timestamp: new Date().toISOString(),
    });
});

app.use('/api/users', userRoutes);

app.listen(PORT, () => {
    console.log(`🟢 Server is running on http://localhost:${PORT}`);
});
