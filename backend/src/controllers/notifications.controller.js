import {
  readData,
  writeData,
} from "../utils/db.js";

function now() {
  return new Date().toISOString();
}

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function buildSeedNotifications(user, users, puzzles, channels) {
  const others = users.filter((u) => u.id !== user.id);
  const pick = (i) => others.length ? others[i % others.length] : null;
  const u1 = pick(0);
  const u2 = pick(1);
  const u3 = pick(2);
  const puzzle = puzzles[0] || {};
  const channel = channels[0] || {};
  const name = (u) => (u ? `${u.firstName} ${u.lastName}` : "Участник ProLink");
  const profileHref = (u) => (u ? `/profile/${u.id}` : "/feed");

  // deterministic arrangement so the people shown differ per user
  const rotate = user.id ? user.id.charCodeAt(0) % Math.max(1, others.length) : 0;
  const p1 = pick(rotate);
  const p2 = pick(rotate + 1);
  const p3 = pick(rotate + 2);

  const items = [
    {
      id: `seed-${user.id}-puzzle`,
      userId: user.id,
      seed: true,
      type: "puzzle",
      icon: puzzle.icon || "🧩",
      iconBg: "linear-gradient(135deg, #f97316, #ea580c)",
      text: `**Не прерывайте свою 2-дневную серию!** Сыграйте в игру ${puzzle.title || "Zip № 641"}, пока не истек срок её действия (оставшееся время — 21 час).`,
      actionLabel: "Ваш ход",
      href: "/puzzles",
      read: false,
      createdAt: hoursAgo(7),
    },
    {
      id: `seed-${user.id}-job`,
      userId: user.id,
      seed: true,
      type: "job",
      icon: "💼",
      iconBg: "linear-gradient(135deg, #fb923c, #f97316)",
      text: "**Не забудьте подать заявку на вакансию, которую вы сохранили:** 2 дня назад: Администратор баз данных в компании Dushanbe City.",
      href: "/jobs",
      read: false,
      createdAt: hoursAgo(15),
    },
    {
      id: `seed-${user.id}-profile-view`,
      userId: user.id,
      seed: true,
      type: "profile_view",
      image: p1?.avatarUrl || "",
      fallback: p1 ? `${p1.firstName} ${p1.lastName}` : "ProLink",
      text: `**${name(p1)}** просмотрел(а) ваш профиль. **См. все просмотры.**`,
      headline: p1?.headline || "",
      href: profileHref(p1),
      read: true,
      createdAt: hoursAgo(18),
    },
    {
      id: `seed-${user.id}-news`,
      userId: user.id,
      seed: true,
      type: "news",
      image: channel.logo || "",
      fallback: "in",
      text: "**Организация Airtel Nigeria разогрела контент:** We are excited to receive the Best in Financial Inclusion Award at the Sustainability, Enterprise, and Responsibility (The SERAS Africa) Awards for the...",
      href: "/news",
      read: true,
      createdAt: hoursAgo(26),
    },
    {
      id: `seed-${user.id}-suggestion`,
      userId: user.id,
      seed: true,
      type: "suggestion",
      image: p2?.avatarUrl || "",
      fallback: p2 ? `${p2.firstName} ${p2.lastName}` : "ProLink",
      text: `**Возможно, вы знаете участника ${name(p2)}.** Добавьте его(её) в свою сеть контактов.`,
      headline: p2?.headline || "",
      href: profileHref(p2),
      boxed: true,
      read: true,
      createdAt: hoursAgo(28),
    },
    {
      id: `seed-${user.id}-follow`,
      userId: user.id,
      seed: true,
      type: "follow",
      image: p3?.avatarUrl || "",
      fallback: p3 ? `${p3.firstName} ${p3.lastName}` : "ProLink",
      text: `**Люди с похожими интересами отслеживают участника ${name(p3)}.** Начните отслеживать этого участника, чтобы видеть его публикации.`,
      headline: p3?.headline || "",
      href: profileHref(p3),
      read: true,
      createdAt: hoursAgo(30),
    },
  ];
  return items;
}

export async function listNotifications(req, res) {
  const notifications = await readData("notifications.json").catch(() => []);
  const userId = req.user.id;
  let changed = false;

  const hasSeed = notifications.some((n) => n.userId === userId && n.seed);
  if (!hasSeed) {
    const [users, puzzles, channels] = await Promise.all([
      readData("users.json").catch(() => []),
      readData("puzzles.json").catch(() => []),
      readData("channels.json").catch(() => []),
    ]);
    const seedItems = buildSeedNotifications(req.user, users, puzzles, channels);
    // keep only the fresh seeded items highlighted as unread
    for (const n of notifications) {
      if (n.userId === userId) n.read = true;
    }
    notifications.push(...seedItems);
    changed = true;
  }

  if (changed) {
    await writeData("notifications.json", notifications);
  }

  const userNotifications = notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.status(200).json(userNotifications);
}

export async function readAllNotifications(req, res) {
  const notifications = await readData("notifications.json").catch(() => []);
  const updated = notifications.map((n) =>
    n.userId === req.user.id ? { ...n, read: true } : n
  );
  await writeData("notifications.json", updated);
  res.status(200).json({ message: "All notifications read" });
}

export async function readNotification(req, res) {
  const notifications = await readData("notifications.json").catch(() => []);
  const idx = notifications.findIndex(
    (n) => n.id === req.params.id && n.userId === req.user.id
  );
  if (idx === -1) {
    return res.status(404).json({ message: "Notification not found" });
  }
  const read =
    typeof req.body?.read === "boolean" ? req.body.read : true;
  notifications[idx] = { ...notifications[idx], read };
  await writeData("notifications.json", notifications);
  res.status(200).json(notifications[idx]);
}

export async function deleteNotification(req, res) {
  const notifications = await readData("notifications.json").catch(() => []);
  const idx = notifications.findIndex(
    (n) => n.id === req.params.id && n.userId === req.user.id
  );
  if (idx === -1) {
    return res.status(404).json({ message: "Notification not found" });
  }
  notifications.splice(idx, 1);
  await writeData("notifications.json", notifications);
  res.status(200).json({ message: "Notification deleted" });
}
