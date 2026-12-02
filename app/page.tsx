import { readConfig } from "./store";
import Wheel from "./wheel";

export const dynamic = "force-dynamic";

export default function Page() {
  return <Wheel config={readConfig()} />;
}
