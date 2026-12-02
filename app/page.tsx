import { readConfig } from "./store";
import Wheel from "./wheel";

export const dynamic = "force-dynamic";

export default async function Page() {
  return <Wheel config={await readConfig()} />;
}
