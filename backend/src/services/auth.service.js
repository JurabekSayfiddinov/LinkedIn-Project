import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { readData, writeData } from "../utils/db.js";

export function safeUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}

function createToken(user) {
  return jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function fail(message, status) {
  throw Object.assign(new Error(message), { status });
}

export async function register(data) {
  const { firstName, lastName, email, password, headline } = data;

  if (
    [firstName, lastName, email, password, headline].some(
      (value) => typeof value !== "string" || !value.trim()
    )
  ) {
    fail("All fields are required", 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    fail("Invalid email", 400);
  }

  if (password.length < 6) {
    fail("Password must be at least 6 characters", 400);
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    fail("Password is too long", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = await readData("users.json");

  const exists = users.some(
    (user) => user.email === normalizedEmail
  );

  if (exists) {
    fail("Email already exists", 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = {
    id: randomUUID(),
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: normalizedEmail,
    passwordHash,
    headline: headline.trim(),
    location: "",
    about: "",
    avatarUrl: "",
    coverUrl: "",
    experience: [],
    education: [],
    skills: [],
    school: "",
    industry: "",
    premium: false,
    verified: false,
    openToWork: false,
    coverDesign: "gradient-circles",
    urlSlug: `${firstName.trim().toLowerCase()}-${lastName.trim().toLowerCase()}-${randomUUID().slice(0, 5)}`,
    createdAt: new Date().toISOString(),
  };

  users.push(user);

  await writeData("users.json", users);

  return {
    token: createToken(user),
    user: safeUser(user),
  };
}

export async function login(data) {
  const { email, password } = data;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    fail("Email and password are required", 400);
  }

  const users = await readData("users.json");

  const user = users.find(
    (item) => item.email === email.trim().toLowerCase()
  );

  if (!user) {
    fail("Invalid email or password", 401);
  }

  const isValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isValid) {
    fail("Invalid email or password", 401);
  }

  return {
    token: createToken(user),
    user: safeUser(user),
  };
}