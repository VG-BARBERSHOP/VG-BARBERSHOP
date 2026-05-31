const { supabase } = require('../services/supabaseClient');

const getDashboardStats = async (req, res, next) => {
  try {
    // Total de citas del mes
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const { count: totalAppointments } = await supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })
      .gte('appointment_date', startOfMonth);

    // Servicios más pedidos
    const { data: topServices } = await supabase
      .from('appointments')
      .select('service_id, services(name)', { count: 'exact' })
      .eq('status', 'completed')
      .limit(5);

    // Ganancias estimadas (solo citas completadas)
    const { data: earningsData } = await supabase
      .from('appointments')
      .select('services(price)')
      .eq('status', 'completed');
    const totalEarnings = earningsData.reduce((sum, apt) => sum + (apt.services?.price || 0), 0);

    res.json({
      totalAppointments,
      topServices,
      totalEarnings,
      // Más estadísticas se pueden añadir
    });
  } catch (err) {
    next(err);
  }
};

const updateSchedule = async (req, res, next) => {
  try {
    const { schedules } = req.body; // array de { id, start_time, end_time, is_available }
    for (const sch of schedules) {
      await supabase.from('schedules').update(sch).eq('id', sch.id);
    }
    res.json({ message: 'Horarios actualizados' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats, updateSchedule };