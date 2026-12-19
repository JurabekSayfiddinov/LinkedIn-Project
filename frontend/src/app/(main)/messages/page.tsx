import MessagesClient from "./MessagesClient";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  const { userId = null } = await searchParams;
  return <MessagesClient initialUserId={userId} />;
}
