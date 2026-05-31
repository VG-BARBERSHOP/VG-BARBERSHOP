const express = require('express');
const { supabase } = require('../services/supabaseClient');
const router = express.Router();

// Obtener todos los horarios (público)
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('schedules').select('*').order('day_of_week');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;