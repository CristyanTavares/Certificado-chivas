# ADN Rojiblanco

Quiz em espanhol mexicano para a torcida do Guadalajara. Esta versão é uma demonstração independente. O visitante responde a três perguntas, vê seu perfil, personaliza um dos quatro certificados e bate um pênalti para liberar a oferta.

## Executar

Na pasta que contém `index.html`, rode `python3 -m http.server 3000` e acesse [a página local](http://localhost:3000). O projeto usa módulos JavaScript e precisa de um servidor HTTP. A pasta pode ser hospedada como site estático, sem compilação ou dependências de produção.

## Demonstração

- Os dados ficam no `sessionStorage` da aba. O botão “Volver a hacer el test” reinicia a experiência.
- O preço ilustrativo cai de MX$ 98 para MX$ 49. O bônus fica disponível por 12 minutos, com uma prorrogação de 5 minutos. O desconto continua depois do fim do bônus.
- O botão “Recibir mi certificado” abre uma demonstração gratuita. O navegador gera um certificado PNG de 3000 × 2000 pixels e, durante a promoção, um papel de parede de 1080 × 1920 pixels.
- A numeração é comemorativa e aleatória. A demonstração não registra pedidos, cobra valores, envia e-mails nem ativa pixels de publicidade.

## Personalizar

| Arquivo | Conteúdo |
| --- | --- |
| `campaign.js` | Preços em pesos mexicanos, integração de pedidos, checkout e sorteio opcional |
| `content.js` | Perguntas, respostas e trechos de perfil |
| `certificate.js` | Modelos, diagramação, geração do PNG e do bônus |
| `assets/cover*.webp` | Três exemplos da abertura, renderizados com nome ilustrativo |
| `penalty.js` | Campo, goleiro e seis opções de chute |
| `app.js` e `style.css` | Navegação, apresentação e interações |

## Para vender

É preciso contratar ou conectar o serviço de pedidos, o pagamento e a entrega digital. O projeto inclui o cliente da integração. A demonstração é ativada quando `orders` ou `checkout` está vazio.

1. Defina os preços e configure no provedor o produto com o valor final. Em `campaign.js`, informe o endpoint em `orders` e a URL HTTPS de pagamento em `checkout`.
2. O endpoint recebe por POST um JSON com `name`, `answers` (três índices de 0 a 3), `model` (0 a 3), `serial` e `redeemed` (horário local do resgate em milissegundos desde a época Unix). Valide os dados e gere um identificador no servidor. A resposta esperada é `{"id":"pedido-123"}`. O redirecionamento inclui esse identificador no parâmetro `src` e preserva os parâmetros UTM da campanha. Ajuste o parâmetro se o provedor usar outro campo de referência.
3. Confirme preço, prazo do bônus e pagamento no servidor. Vincule o pedido à confirmação do provedor e ao e-mail de entrega. As prévias locais são acessíveis pelo navegador. Para limitar o acesso aos arquivos finais, gere-os no servidor após confirmar o pagamento e use prévias com marca d'água.
4. Publique as condições reais da oferta e o aviso de privacidade. Para ativar a seção de sorteio, preencha `giveaway` com os prêmios, o título e o link do regulamento confirmado. A inscrição e a apuração precisam de operação própria.

## Recursos

Artes de estádio, torcedores e molduras criadas para este projeto. O [escudo do Club Deportivo Guadalajara](https://en.wikipedia.org/wiki/File:Guadalajara_CD.svg) pertence ao respectivo titular. Verifique a autorização de uso comercial antes de divulgar. As fontes Allura, Anton, Cinzel e Montserrat acompanham suas licenças em `assets`.
