import { removeWorkout } from "../../../../../server/handlers";

type P = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
export const DELETE = async (req: Request, ctx: P) => removeWorkout(req, await ctx.params);
