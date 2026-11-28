import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import type { Records } from "@/lib/record";
import { getUserId } from "@/lib/session";
import Dashboard from "../dashboard";

export default async function CatatanPage() {
  const userId = await getUserId();
  const user = userId
    ? await db.user.findUnique({
        where: { id: userId },
        include: { records: true },
      })
    : null;
  if (!user) redirect("/login");

  const records: Records = Object.fromEntries(
    user.records.map((r) => [r.date, { income: Number(r.income), spending: Number(r.spending), closed: r.closed }]),
  );
  return <Dashboard user={{ name: user.name ?? "Pengguna", shopName: user.shopName }} initialRecords={records} />;
}