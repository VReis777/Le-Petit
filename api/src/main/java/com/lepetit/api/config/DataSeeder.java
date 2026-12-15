package com.lepetit.api.config;

import com.lepetit.api.domain.Product;
import com.lepetit.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Seed/upsert do cardápio de Natal. Produtos existentes são atualizados
 * (sem mexer no estoque); novos são criados. Itens criados pela Flávia
 * no painel não são afetados.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository repository;

    @Override
    @Transactional
    public void run(String... args) {
        List<Product> seed = List.of(
                // NATAL · BOLOS & TORTAS
                p("bolo-natalino-decorado", "Bolo de Decoração Natalina",
                        "Bolo decorado tema de Natal, rende 10 fatias. Sabores: brigadeiro, chocolate branco, maracujá, dois amores, beijinho, queijo queimado, abacaxi com coco, doce de leite com abacaxi e doce de leite com ameixa. Encomendas até 22/12 mediante sinal de 50%. Retirada dia 24/12, a partir das 15h, na Estrada da Saudade.",
                        "natal", "bolos-tortas", 130.0, "bolo (10 fatias)", "/img/natal-1.jpg", "Especial Natal", null),
                p("bolo-torta-natal-p", "Bolo/Torta de Natal — P",
                        "Torta ou bolo tamanho P para a sua mesa de Natal.",
                        "natal", "bolos-tortas", 85.0, "tamanho P", "/img/natal-5.jpg", "Natal", null),
                p("bolo-torta-natal-m", "Bolo/Torta de Natal — M",
                        "Torta ou bolo tamanho M para a sua mesa de Natal.",
                        "natal", "bolos-tortas", 110.0, "tamanho M", "/img/natal-5.jpg", "Natal", null),
                p("bolo-torta-natal-g", "Bolo/Torta de Natal — G",
                        "Torta ou bolo tamanho G para a sua mesa de Natal.",
                        "natal", "bolos-tortas", 160.0, "tamanho G", "/img/natal-5.jpg", "Natal", null),
                // NATAL · DOCES & MINIATURAS
                p("mini-banoffee", "Mini Banoffee",
                        "Mini banoffee — camada de banana, doce de leite e chantilly.",
                        "natal", "doces", 6.0, "unidade", "/img/natal-2.jpg", "Especial Natal", null),
                p("mini-tortinha-limao", "Mini Tortinha de Limão",
                        "Mini tortinha com creme de limão.",
                        "natal", "doces", 6.0, "unidade", "/img/natal-2.jpg", "Especial Natal", null),
                p("cake-donut-natal", "Cake Donut Decorado de Natal",
                        "Cake donut com decoração temática de Natal.",
                        "natal", "doces", 4.0, "unidade", "/img/natal-2.jpg", "Especial Natal", null),
                p("caixa-presenteavel-p", "Caixa Presenteável P",
                        "Adicional de embalagem: caixa presenteável para até 4 unidades de doces.",
                        "natal", "doces", 7.0, "caixa (4 un.)", "/img/natal-2.jpg", null, null),
                p("caixa-presenteavel-m", "Caixa Presenteável M",
                        "Adicional de embalagem: caixa presenteável para até 10 unidades de doces.",
                        "natal", "doces", 10.0, "caixa (10 un.)", "/img/natal-2.jpg", null, null),
                // NATAL · CHOCOTONES
                p("chocolate-recheado-natal", "Chocotones de Natal",
                        "Chocotone — chocolate ao leite com panetone. Sabores: chocolate, brigadeiro branco com geleia de morango, maracujá, dois amores e chocolate branco. A partir de R$70.",
                        "natal", "chocolates", 70.0, "unidade", "/img/natal-3.jpg", "Especial Natal", null),
                // NATAL · SALGADOS & MARMITAS (prazo até 21/12)
                p("empadao-marmita", "Empadão de Frango com Requeijão — Marmita",
                        "Empadão de frango com requeijão em marmita individual. Encomendas até 21/12.",
                        "natal", "salgados", 13.0, "marmita individual", "/img/natal-4.jpg", "Encomenda até 21/12", "2026-12-21"),
                p("empadao-3", "Empadão de Frango com Requeijão — 3 porções",
                        "Empadão de frango com requeijão, 3 porções. Encomendas até 21/12.",
                        "natal", "salgados", 23.0, "3 porções", "/img/natal-4.jpg", "Encomenda até 21/12", "2026-12-21"),
                p("empadao-6", "Empadão de Frango com Requeijão — 6 porções",
                        "Empadão de frango com requeijão, 6 porções. Encomendas até 21/12.",
                        "natal", "salgados", 45.0, "6 porções", "/img/natal-4.jpg", "Encomenda até 21/12", "2026-12-21"),
                p("empadao-10", "Empadão de Frango com Requeijão — 10 porções",
                        "Empadão de frango com requeijão, 10 porções. Encomendas até 21/12.",
                        "natal", "salgados", 75.0, "10 porções", "/img/natal-4.jpg", "Encomenda até 21/12", "2026-12-21"),
                p("empadao-15", "Empadão de Frango com Requeijão — 15 porções",
                        "Empadão de frango com requeijão, 15 porções. Encomendas até 21/12.",
                        "natal", "salgados", 120.0, "15 porções", "/img/natal-4.jpg", "Encomenda até 21/12", "2026-12-21")
        );

        int created = 0, updated = 0;
        for (Product s : seed) {
            // prazo padrão Natal = 22/12
            if (s.getOrderDeadline() == null) s.setOrderDeadline("2026-12-22");
            var existing = repository.findById(s.getId());
            if (existing.isPresent()) {
                Product e = existing.get();
                e.setName(s.getName());
                e.setDescription(s.getDescription());
                e.setCategory(s.getCategory());
                e.setSubcategory(s.getSubcategory());
                e.setPriceFrom(s.getPriceFrom());
                e.setUnit(s.getUnit());
                e.setImage(s.getImage());
                e.setBadge(s.getBadge());
                e.setQuoteOnly(s.getQuoteOnly());
                e.setOrderDeadline(s.getOrderDeadline());
                repository.save(e);
                updated++;
            } else {
                repository.save(s);
                created++;
            }
        }
        log.info("Seed cardápio: {} criados, {} atualizados", created, updated);
    }

    private Product p(String id, String name, String desc, String cat, String sub,
                      double price, String unit, String image, String badge, String deadline) {
        return Product.builder()
                .id(id).name(name).description(desc).category(cat).subcategory(sub)
                .priceFrom(price).unit(unit).image(image).badge(badge)
                .quoteOnly(false).orderDeadline(deadline)
                .build();
    }
}
