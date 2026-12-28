import { myConsultancies } from "../../../../server/handlers";

type P = { params: Promise<Record<string, string>> };
export const dynamic = "force-dynamic";
export const GET = async (req: Request, ctx: P) => myConsultancies(req, await ctx.params);
