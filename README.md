# Le Petit — Site de encomendas (Natal 2026)

Site da **Le Petit** (@lepetit1510) — doces e salgados artesanais da Flávia, Petrópolis/RJ.
Frontend React + backend Spring Boot com banco H2 e notificação via **Z-API (WhatsApp)**.

## Rodar localmente

```bash
# Terminal 1 — API (porta 8081)
cd api
./mvnw spring-boot:run          # Linux/Mac
mvnw.cmd spring-boot:run        # Windows

# Terminal 2 — site (porta 5175, proxy /api → 8081)
cd web
npm install                     # primeira vez
npm run dev
npm run build                   # gera web/dist para publicar
```

## Painel da Flávia (admin)

- URL: `/admin` (só aparece para quem está logado como admin)
- Login inicial: `admin@lepetit.local` / `senha@123` — **troca de senha obrigatória no 1º acesso**
- Para trocar o e-mail/senha inicial antes do primeiro boot, defina as variáveis de ambiente:
  `LEPETIT_ADMIN_EMAIL` e `LEPETIT_ADMIN_PASSWORD`
- No painel ela vê pedidos, faturamento e muda o status
  (Recebido → Sinal confirmado → Em produção → Pronto p/ retirada → Entregue).
  O status aparece em tempo real na página "Meus pedidos" do cliente.

## Notificação no WhatsApp (Z-API)

Quando um pedido é criado, a API chama a Z-API e manda mensagem pro WhatsApp da Flávia
com código, itens, total e sinal de 50%. Para ativar:

1. Criar conta em https://app.z-api.io e conectar o número da Flávia
2. Copiar **Instance ID** e **Token** do painel
3. Preencher em `api/src/main/resources/application.properties`:

```properties
lepetit.zapi.instance=SEU_INSTANCE_ID
lepetit.zapi.token=SEU_TOKEN
lepetit.zapi.phone=5524XXXXXXXXX   # WhatsApp da Flávia, DDI+DDD+número
```

Sem essas credenciais a API só loga o pedido (funciona normal, sem notificação).

## Publicar

- **Site (Vercel):** importar `web/` como projeto Vite. Em produção, o front precisa
  saber a URL da API: criar variável de ambiente `VITE_API_URL=https://sua-api...`
  no build do Vercel (ou servir a API no mesmo domínio).
- **API:** subir em qualquer host Java (Render, Railway). Trocar o banco H2 por
  PostgreSQL em produção (`spring.datasource.url`) e gerar chave JWT forte
  (`lepetit.jwt.secret`).

## Estrutura

```
web/src/
├── data/site.ts      → menu, dados da loja, links de pedido
├── data/products.ts  → cardápio (natal / doces / salgados)
├── lib/orders.ts     → pedidos locais + status
├── lib/api.ts        → cliente HTTP da API
├── store/            → carrinho + login (localStorage)
├── components/       → menu lateral, carrinho, chat, rodapé
└── pages/            → Home, Natal, Categoria, Produto, Checkout,
                       Pedidos, ComoEncomendar, Login, Admin

api/src/main/java/com/lepetit/api/
├── domain/     → Order, Product, User, Visit
├── web/        → OrderController, AdminController, AuthController...
├── service/    → OrderService, NotificationService (Z-API)
└── config/     → DataSeeder (cardápio), UserSeeder (admin), SecurityConfig (JWT)
```

## Pendente

- [ ] WhatsApp da Flávia → `store.whatsapp` em `web/src/data/site.ts`
- [ ] Credenciais Z-API → `application.properties`
- [ ] E-mail da Flávia para o admin → `LEPETIT_ADMIN_EMAIL`
- [ ] Acervo Doces/Salgados → `web/src/data/products.ts` + `DataSeeder.java`
