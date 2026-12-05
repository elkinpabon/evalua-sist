import { currentUser } from '../lib/auth.mjs';
import { dashboard } from '../lib/rounds.mjs';
import Studio from './studio';
export const dynamic='force-dynamic';
export default async function Page() {
  const user=await currentUser();
  return <Studio user={user} initial={user?await dashboard(user.id):null}/>;
}
