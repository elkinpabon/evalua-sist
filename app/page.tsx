import { currentUser } from "../lib/auth.mjs";
import { dashboard } from "../lib/rounds.mjs";
import Studio from "./studio";
import type { Dashboard, User } from "./model";
export const dynamic = "force-dynamic";
export default async function Page() {
  const user = (await currentUser()) as User | null;
  const initial = user ? ((await dashboard(user.id)) as Dashboard) : null;
  return <Studio user={user} initial={initial} />;
}
