export const errorHandler = (err, req, res, next) => {
  console.error(err); // server log, monitoring uchun

  // Agar custom error bo‘lsa status qo‘yish
  const statusCode = err.status || 500;

  // Response body — sensitive info chiqmasligi kerak
  const response = {
    status: "error",
    message: statusCode === 500 ? "Internal Server Error" : err.message,
  };

  // Productionda stack chiqarilmaydi
  if (process.env.NODE_ENV !== "production") {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
