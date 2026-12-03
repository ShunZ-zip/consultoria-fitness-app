---
status: proposed
---

# Hospedagem em Cloudflare Workers com OpenNext, no plano gratuito

O app Next.js será publicado em Cloudflare Workers pelo adaptador OpenNext, começando no plano gratuito por custo. A decisão só é aceita se um teste técnico (Next.js mínimo com Prisma, dois schemas e login) couber nos limites, principalmente os 10 ms de processamento por requisição.

## Considered Options

Vercel (menos configuração, mas o plano gratuito não permite uso comercial); Cloudflare Pages (indicado para sites estáticos); `vinext`, recomendado por padrão pela Cloudflare, mas em beta.

## Consequences

Se o teste não couber no gratuito, escolhe-se entre o plano pago da Cloudflare e outra hospedagem. O OpenNext não garante funcionamento no Windows, então a publicação usa um build em Linux na nuvem.
