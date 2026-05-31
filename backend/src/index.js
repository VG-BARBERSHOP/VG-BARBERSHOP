require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { supabase } = require('./services/supabaseClient');
const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');
const adminRoutes = require('./routes/admin');
const scheduleRoutes = require('./routes/schedules');
const reviewRoutes = require('./routes/reviews');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:4200', credentials: true }));
app.use(express.json());
app.set('trust proxy', 1); // 🔥 Agrega esta línea


const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use(limiter);

// Inyectar supabase en req
app.use((req, res, next) => {
  req.supabase = supabase;
  next();
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/reviews', reviewRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
// Obtener servicios (para el frontend)
app.get('/api/services', async (req, res, next) => {
  try {
    const { data, error } = await req.supabase.from('services').select('*').eq('is_active', true);
    if (error) throw error;
    res.json(data);
  } catch (err) { next(err); }
});

// Manejador global de errores
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Backend VG BARBERSHOP corriendo en puerto ${PORT}`));