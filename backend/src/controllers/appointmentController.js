const { supabase } = require('../services/supabaseClient');
const { addMinutes, differenceInMinutes, parseISO } = require('date-fns');
const notificationService = require('../services/notificationService');

// Obtener horarios disponibles para una fecha
const getAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: 'Fecha requerida' });

    const dayOfWeek = new Date(date).getDay();
    const { data: schedule } = await supabase
      .from('schedules')
      .select('*')
      .eq('day_of_week', dayOfWeek)
      .single();

    if (!schedule || !schedule.is_available) return res.json([]);

    const { data: appointments } = await supabase
      .from('appointments')
      .select('start_time, end_time')
      .eq('appointment_date', date)
      .in('status', ['confirmed', 'rescheduled']);

    let slots = [];
    let current = new Date(`${date}T${schedule.start_time}`);
    const end = new Date(`${date}T${schedule.end_time}`);

    while (current < end) {
      const startStr = current.toTimeString().slice(0, 5);
      const endStr = addMinutes(current, 30).toTimeString().slice(0, 5);
      const ocupado = appointments.some(apt => apt.start_time <= startStr && apt.end_time > startStr);
      if (!ocupado) {
        slots.push({ start: startStr, end: endStr });
      }
      current = addMinutes(current, 30);
    }
    res.json(slots);
  } catch (err) {
    next(err);
  }
};

// Crear una cita
const createAppointment = async (req, res, next) => {
  try {
    const { user_id, service_id, appointment_date, start_time, companion_name, companion_phone } = req.body;

    if (req.user.id !== user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No puedes reservar para otro usuario' });
    }

    // Obtener duración del servicio
    const { data: service, error: serviceError } = await supabase
      .from('services')
      .select('duration_minutes, name, price')
      .eq('id', service_id)
      .single();
    if (serviceError || !service) return res.status(404).json({ error: 'Servicio no encontrado' });

    const end_time = addMinutes(new Date(`2000-01-01T${start_time}`), service.duration_minutes).toTimeString().slice(0, 5);

    // Verificar conflicto
    const { data: conflict } = await supabase
      .from('appointments')
      .select('id')
      .eq('appointment_date', appointment_date)
      .eq('start_time', start_time)
      .in('status', ['confirmed', 'rescheduled']);
    if (conflict && conflict.length > 0) {
      return res.status(409).json({ error: 'Horario no disponible' });
    }

    const { data, error } = await supabase
      .from('appointments')
      .insert([{
        user_id, service_id, appointment_date, start_time, end_time,
        status: 'confirmed', companion_name, companion_phone
      }])
      .select();

    if (error) throw error;

    // Notificar al cliente
    const { data: user } = await supabase.from('users').select('phone, full_name').eq('id', user_id).single();
    const message = `✨ VG BARBERSHOP: Tu cita para ${service.name} ha sido confirmada para el ${appointment_date} a las ${start_time}. ¡Te esperamos!`;
    await notificationService.send(user.phone, message, 'whatsapp');

    res.status(201).json(data[0]);
  } catch (err) {
    next(err);
  }
};

// Cancelar cita (con validación de 1 hora)
const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: appointment } = await supabase
      .from('appointments')
      .select('user_id, appointment_date, start_time, service_id')
      .eq('id', id)
      .single();

    if (!appointment) return res.status(404).json({ error: 'Cita no encontrada' });

    if (req.user.id !== appointment.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    const appointmentDateTime = new Date(`${appointment.appointment_date}T${appointment.start_time}`);
    const now = new Date();
    const diffMinutes = differenceInMinutes(appointmentDateTime, now);

    if (diffMinutes < 60) {
      return res.status(400).json({ error: 'Las cancelaciones deben realizarse con mínimo 1 hora de anticipación.' });
    }

    const { error } = await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', id);
    if (error) throw error;

    // Notificar cancelación
    const { data: user } = await supabase.from('users').select('phone').eq('id', appointment.user_id).single();
    await notificationService.send(user.phone, `❌ Tu cita del ${appointment.appointment_date} a las ${appointment.start_time} ha sido cancelada.`, 'whatsapp');

    res.json({ message: 'Cita cancelada exitosamente' });
  } catch (err) {
    next(err);
  }
};

// Obtener citas del usuario autenticado
const getUserAppointments = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, services(name, price)')
      .eq('user_id', req.user.id)
      .order('appointment_date', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAvailableSlots, createAppointment, cancelAppointment, getUserAppointments };