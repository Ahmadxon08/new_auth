import { connectDB } from "../config/db.js";
import { User } from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";

const createAdmin = async () => {
  try {
    await connectDB();

    const existingAdmin = await User.findOne({ role: "superAdmin" });
    if (existingAdmin) {
      console.log("SuperAdmin already exists");
      process.exit(0);
    }

    const hashedPassword = await hashPassword("admin123");

    const admin = new User({
      username: "superadmin",
      email: "admin@example.com",
      password: hashedPassword,
      role: "superAdmin",
    });

    await admin.save();
    console.log("SuperAdmin created successfully");
    console.log("Email: admin@example.com");
    console.log("Password: admin123");
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    process.exit(0);
  }
};

createAdmin();
