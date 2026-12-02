import { recordSpin } from "../../store";

export async function POST() {
  return Response.json(await recordSpin());
}
