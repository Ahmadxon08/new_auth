/**
 * Global error handler middleware
 * @param {Error} err - Xatolik obyekti
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Next middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error(err); // server log, monitoring uchun

  // Agar custom error bo‘lsa status qo‘yish
  const statusCode = err.status || 500;

  // Response body — sensitive info chiqmasligi kerak
  const response = {
    status: "error",
    message: statusCode === 500 ? "Internal Server Error" : err.message,
  };

  res.status(statusCode).json(response);
};
