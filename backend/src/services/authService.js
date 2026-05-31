const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { supabase } = require('./supabaseClient');

const register = async (userData) => {
  const { full_name, age, city, phone, password } = userData;

  // Validar que el teléfono no exista
  const { data: existing } = await supabase
    .from('users')
    .select('phone')
    .eq('phone', phone)
    .single();
  if (existing) throw new Error('El teléfono ya está registrado');

  const hashedPassword = await bcrypt.hash(password, 10);
  const { data, error } = await supabase
    .from('users')
    .insert([{ full_name, age, city, phone, password_hash: hashedPassword, role: 'client' }])
    .select();

  if (error) throw error;

  const token = jwt.sign(
    { id: data[0].id, role: data[0].role, phone: data[0].phone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return { user: { id: data[0].id, full_name, phone, role: 'client' }, token };
};

const login = async (phone, password) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('phone', phone)
    .single();

  if (error || !data) throw new Error('Usuario no encontrado');

  const valid = await bcrypt.compare(password, data.password_hash);
  if (!valid) throw new Error('Contraseña incorrecta');

  const token = jwt.sign(
    { id: data.id, role: data.role, phone: data.phone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return { user: { id: data.id, full_name: data.full_name, phone: data.phone, role: data.role }, token };
};

module.exports = { register, login };