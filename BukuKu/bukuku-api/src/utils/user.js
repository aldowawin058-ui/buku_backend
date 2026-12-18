const publicUser = (u) => ({
  id: u.id,
  nama: u.nama,
  email: u.email,
  role: u.role,
  alamat: u.alamat,
  no_hp: u.no_hp,
  poin: u.poin,
});
module.exports = { publicUser };
