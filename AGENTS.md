# Le Petit — Memória do Projeto

Doces & salgados artesanais da Flávia (Ana Flávia), Petrópolis/RJ. Site de encomendas de Natal 2026.

## Infraestrutura

| Serviço | Onde | URL / Detalhes |
|---|---|---|
| Frontend | Vercel | `https://le-petit-liart.vercel.app` — auto-deploy no push pra `main` (~1 min). Env: `VITE_API_URL` |
| API | Render (Docker, free) | `https://lepetit-api-onrender-com.onrender.com` — serviço `LePetit` (srv-dcgpsfafngtc73f4nb20), Root Dir `api`, auto-deploy On Commit mas builds demoram 30-45 min (fila do free) |
| Banco | Supabase Postgres | projeto `zvznavadrzkykeombnwi`, org `lepetitflavia@gmail.com`, região us-west-2. Conexão via pooler session `aws-0-us-west-2.pooler.supabase.com:5432` |
| Deploy hook Render | — | `https://api.render.com/deploy/srv-dcgpsfafngtc73f4nb20?key=***` (chave guardada pelo Victor — não commitar) |

## Comandos

- Frontend: `cd web && npm run build` (tsc + vite)
- API: `cd api && ./mvnw -q compile` ou `./mvnw spring-boot:run` (sobe na 8081)
- Git identity: commits saem como **Victor <h.reis777@gmail.com>**

## Variáveis de ambiente (Render)

`DB_URL`, `DB_DRIVER=org.postgresql.Driver`, `DB_USER`, `DB_PASS`, `LEPETIT_JWT_SECRET`, `LEPETIT_ADMIN_EMAIL`, `LEPETIT_ADMIN_PASSWORD`. Sem `DB_URL` cai em H2 local.

## Regras de negócio

- **Senha:** mín. 6, máx. 12 caracteres, sem exigir composição.
- **Categorias = abas do menu**, criadas dinamicamente a partir dos produtos (admin digita slug/nome em Catálogo).
- **Produto `active=false`** = rascunho invisível pro público (admin vê como "Oculto"). Ativar = aparece no site na hora.
- **Natal:** prazo de encomenda 22/12 (empadão/salgados 21/12); após o prazo some do site exceto itens já no carrinho.
- **Pedido:** nasce RECEBIDO; flags `sinalPaid`/`paidInFull`/`priority` gerenciadas no painel; baixa estoque automática.
- **Pedidos "reais"** são os do WhatsApp — o site registra, Flávia marca pagamento manualmente.
- **E-mail oficial da loja:** `lepetitflavia@gmail.com` (contato no site; também é admin do painel).
- **WhatsApp loja:** `(24) 99281-0003` → `wa.me/5524992810003`. Z-API ainda sem credenciais (notificações só logam).

## Painel admin (`/pedidos` para ADMIN)

Abas: **Pedidos** (fila prioridade→antiguidade, status, sinal/total pago, WhatsApp, excluir), **Fluxo**, **Visitas**, **Usuários** (criar/remover). Catálogo em `/admin/catalogo` (CRUD por categoria, fotos extras em CSV no campo `images`).

## Pegadinhas resolvidas (não repetir)

- **CORS:** preflight OPTIONS precisa `permitAll` no SecurityConfig; `allowedMethods` precisa incluir PUT/PATCH/DELETE.
- **H2 `ddl-auto=update`:** não adiciona coluna NOT NULL → usar wrapper `Boolean`/`Integer` com `@PrePersist`.
- **Render free dorme** ~15 min sem uso → primeiro request demora ~1 min (cold start).
- **"Failed to fetch"** quase sempre = preflight CORS ou API em rebuild.

## Pendências conhecidas

- Z-API (instance/token) para notificação WhatsApp automática.
- E-mail automático de confirmação de pedido (precisa serviço tipo Resend).
- Migração futura das contas pra Flávia (Vercel/Supabase/Render hoje estão em nome do Victor).
- Troca de senha forçada (`mustChangePassword`) quando e-mail oficial de recuperação existir.
