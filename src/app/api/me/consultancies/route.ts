import { myConsultancies, selectConsultancy } from "../../../../server/handlers";

type P = { params: Promise<Record<string, string>> };
export const dynamic = "force-dynamic";
export const GET = async (req: Request, ctx: P) => myConsultancies(req, await ctx.params);
export const POST = async (req: Request, ctx: P) => selectConsultancy(req, await ctx.params);
