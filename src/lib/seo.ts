/** Título e descrição das páginas, e regras de indexação. Fonte única para o Next, o site estático e o worker. */
export const SITE_NAME = "FisIQ";
export const HOME_TITLE = "FisIQ | Acompanhamento de musculação";
export const HOME_DESCRIPTION = "Consultoria de musculação em um só lugar: o personal prescreve série a série, o aluno registra o treino no celular e os dois acompanham a evolução. Acesso por convite.";
export const OG_IMAGE = "/og.png";

export interface PageSeo { title: string; description: string; index: boolean }

const PAGES: Record<string, PageSeo> = {
  "/": { title: HOME_TITLE, description: HOME_DESCRIPTION, index: true },
  "/login": { title: "Entrar | FisIQ", description: "Entre na sua área de aluno ou de personal no FisIQ.", index: true },
  "/register": { title: "Criar espaço de personal | FisIQ", description: "Personal: crie seu espaço no FisIQ, convide seus alunos e prescreva os treinos.", index: true },
  "/privacidade": { title: "Política de Privacidade | FisIQ", description: "Quais dados o FisIQ guarda, para que servem, quem pode ver e como pedir a exclusão.", index: true },
  "/termos": { title: "Termos e Condições | FisIQ", description: "Regras de uso do FisIQ para personais e alunos.", index: true },
  "/esqueci-senha": { title: "Recuperar senha | FisIQ", description: "Peça um link para redefinir a sua senha no FisIQ.", index: false },
};

/** Páginas que aparecem no sitemap. */
export const PUBLIC_PATHS = Object.keys(PAGES).filter((path) => PAGES[path].index);
/** Áreas privadas ou com token no endereço: fora dos buscadores. */
export const PRIVATE_PREFIXES = ["/api/", "/aluno", "/personal", "/convite/", "/redefinir-senha/"];

export function pageSeo(pathname: string): PageSeo {
  return PAGES[pathname] ?? { title: HOME_TITLE, description: HOME_DESCRIPTION, index: false };
}

export function robotsTxt(origin: string): string {
  return ["User-agent: *", ...PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`), `Sitemap: ${origin}/sitemap.xml`, ""].join("\n");
}

export function sitemapXml(origin: string): string {
  const urls = PUBLIC_PATHS.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
