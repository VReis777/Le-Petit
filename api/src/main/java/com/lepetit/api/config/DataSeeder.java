package com.lepetit.api.config;

import com.lepetit.api.domain.Product;
import com.lepetit.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository repository;

    @Override
    @Transactional
    public void run(String... args) {
        if (repository.count() > 0) return;

        List<Product> seed = List.of(
                // NATAL · BOLOS & TORTAS
                p("bolo-natalino-decorado", "Bolo de Decoração Natalina",
                        "Bolo decorado tema de Natal, rende 10 fatias.", "natal", 130.0, "bolo (10 fatias)", "Especial Natal", false),
                p("bolo-torta-natal-p", "Bolo/Torta de Natal — P",
                        "Torta ou bolo tamanho P para a sua mesa de Natal.", "natal", 85.0, "tamanho P", "Natal", false),
                p("bolo-torta-natal-m", "Bolo/Torta de Natal — M",
                        "Torta ou bolo tamanho M para a sua mesa de Natal.", "natal", 110.0, "tamanho M", "Natal", false),
                p("bolo-torta-natal-g", "Bolo/Torta de Natal — G",
                        "Torta ou bolo tamanho G para a sua mesa de Natal.", "natal", 160.0, "tamanho G", "Natal", false),
                // NATAL · DOCES & MINIATURAS
                p("mini-banoffee", "Mini Banoffee",
                        "Mini banoffee — camada de banana, doce de leite e chantilly.", "natal", 6.0, "unidade", "Especial Natal", false),
                p("mini-tortinha-limao", "Mini Tortinha de Limão",
                        "Mini tortinha com creme de limão.", "natal", 6.0, "unidade", "Especial Natal", false),
                p("cake-donut-natal", "Cake Donut Decorado de Natal",
                        "Cake donut com decoração temática de Natal.", "natal", 4.0, "unidade", "Especial Natal", false),
                p("caixa-presenteavel-p", "Caixa Presenteável P",
                        "Adicional de embalagem: caixa presenteável para até 4 unidades de doces.", "natal", 7.0, "caixa (4 un.)", null, false),
                p("caixa-presenteavel-m", "Caixa Presenteável M",
                        "Adicional de embalagem: caixa presenteável para até 10 unidades de doces.", "natal", 10.0, "caixa (10 un.)", null, false),
                // NATAL · CHOCOTONES
                p("chocolate-recheado-natal", "Chocotones de Natal",
                        "Chocotone — chocolate ao leite com panetone. A partir de R$70.", "natal", 70.0, "unidade", "Especial Natal", false),
                // NATAL · SALGADOS & MARMITAS
                p("empadao-marmita", "Empadão de Frango com Requeijão — Marmita",
                        "Empadão de frango com requeijão em marmita individual.", "natal", 13.0, "marmita individual", "Encomenda até 21/12", false),
                p("empadao-3", "Empadão de Frango com Requeijão — 3 porções",
                        "Empadão de frango com requeijão, 3 porções.", "natal", 23.0, "3 porções", "Encomenda até 21/12", false),
                p("empadao-6", "Empadão de Frango com Requeijão — 6 porções",
                        "Empadão de frango com requeijão, 6 porções.", "natal", 45.0, "6 porções", "Encomenda até 21/12", false),
                p("empadao-10", "Empadão de Frango com Requeijão — 10 porções",
                        "Empadão de frango com requeijão, 10 porções.", "natal", 75.0, "10 porções", "Encomenda até 21/12", false),
                p("empadao-15", "Empadão de Frango com Requeijão — 15 porções",
                        "Empadão de frango com requeijão, 15 porções.", "natal", 120.0, "15 porções", "Encomenda até 21/12", false)
        );

        repository.saveAll(seed);
        log.info("Seed: {} produtos criados", seed.size());
    }

    private Product p(String id, String name, String desc, String cat,
                      double price, String unit, String badge, boolean quoteOnly) {
        return Product.builder()
                .id(id).name(name).description(desc).category(cat)
                .priceFrom(price).unit(unit).badge(badge).quoteOnly(quoteOnly)
                .build();
    }
}
