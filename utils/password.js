import bcrypt from "bcrypt";

/**
 * Parolni hash qiladi
 * @param {string} password - Oddiy parol
 * @returns {string} - Hashlangan parol
 */
export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

/**
 * Parolni tekshiradi
 * @param {string} password - Oddiy parol
 * @param {string} hashedPassword - Hashlangan parol
 * @returns {boolean} - Mos keladimi
 */
export const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};
