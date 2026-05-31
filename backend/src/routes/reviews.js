const express = require('express');
const { authenticate } = require('../middleware/auth');
const { supabase } = require('../services/supabaseClient');
const router = express.Router();

// Obtener reseñas (público)
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, users(full_name)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// Crear reseña (solo después de una cita completada)
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { appointment_id, rating, comment } = req.body;
    // Verificar que la cita pertenezca al usuario y esté completada
    const { data: apt, error: aptErr } = await supabase
      .from('appointments')
      .select('status')
      .eq('id', appointment_id)
      .eq('user_id', req.user.id)
      .single();
    if (aptErr || !apt || apt.status !== 'completed') {
      return res.status(403).json({ error: 'Solo puedes calificar citas completadas' });
    }
    const { data, error } = await supabase
      .from('reviews')
      .insert([{ user_id: req.user.id, appointment_id, rating, comment }])
      .select();
    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;