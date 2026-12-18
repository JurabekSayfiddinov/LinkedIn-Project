import { readData, writeData } from "./db.js";

const avatars = {
  "alex@example.test":
    "https://randomuser.me/api/portraits/men/32.jpg",

  "daniel@example.test":
    "https://randomuser.me/api/portraits/men/75.jpg",

  "sarah@example.test":
    "https://randomuser.me/api/portraits/women/44.jpg",

  "james@example.test":
    "https://randomuser.me/api/portraits/men/46.jpg",

  "emily@example.test":
    "https://randomuser.me/api/portraits/women/65.jpg",
};

const users = await readData("users.json");

const updatedUsers = users.map((user) => {
  if (Object.hasOwn(avatars, user.email)) {
    return {
      ...user,
      avatarUrl: avatars[user.email],
    };
  }

  return user;
});

await writeData("users.json", updatedUsers);

console.log("Mock user avatars updated successfully");