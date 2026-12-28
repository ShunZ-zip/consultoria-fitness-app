// Link que leva à tela pedida: sem sessão, o app guarda o destino em ?voltar= e volta a ele depois do login.
// Só aceita caminhos das áreas logadas deste site, para o parâmetro não virar redirecionamento para fora.
export function safeReturnTo(value: string | null | undefined): string | null {
  if (!value || value.length > 300 || !/^\/(aluno|personal)(?=$|[/?#])/.test(value)) return null;
  return /[\\\s]|\/\/|\/\.\.?(\/|$|\?|#)|%2e|%2f|%5c/i.test(value) ? null : value;
}

export function loginUrl(current: string): string {
  const to = safeReturnTo(current);
  return to ? `/login?voltar=${encodeURIComponent(to)}` : "/login";
}
