# ADN Rojiblanco

O comprador acessa uma única página em `/descarga/`. Ele informa o e-mail da compra e o código HP do comprovante da Hotmart. Se houver um código válido no parâmetro `transaction`, o formulário o preenche. A página permite revisar o nome, personalizar os itens liberados e baixar os PDFs no próprio navegador. O nome pode vir do quiz na mesma aba ou ser preenchido novamente. Não há banco de dados nem envio automático de anexos.

## Cadastro na Hotmart

1. Cadastre um produto para o certificado individual. Configure quatro ofertas de mesmo preço com códigos diferentes. A oferta padrão pode ser uma delas se tiver código próprio. Guarde os links de checkout completos e os respectivos códigos.
2. Cadastre a credencial e a coleção como dois produtos separados. Ative os dois como order bumps nos checkouts das quatro ofertas. A coleção agrupa os quatro modelos em um PDF de quatro páginas.
3. Configure o mesmo endereço HTTPS terminado em `/descarga/` para o retorno de pagamento aprovado. Inclua esse link também nas instruções de acesso de cada produto para quem pagar mais tarde ou voltar em outro dispositivo. Oriente o cliente a ter o e-mail e o código HP do comprovante em mãos. Guarde o ZIP do projeto em local privado.
4. No arquivo `public/campaign.js`, substitua os quatro campos vazios de `checkout` pelos links na ordem abaixo. Ajuste os preços em MXN para os valores reais. O preço de venda da edição 2027 é 49 MXN. Configure esse valor em cada uma das quatro ofertas na Hotmart. Cada campo vazio mantém o respectivo modelo em demonstração com marca d’água. O checkout recebe os parâmetros UTM usuais.

| Posição | Oferta do certificado individual | Variável do código da oferta na Vercel |
|---|---|---|
| 0 | Clásico | HOTMART_OFERTA_CLASICO |
| 1 | Rebaño Sagrado | HOTMART_OFERTA_REBANO |
| 2 | Pasión eterna | HOTMART_OFERTA_PASION |
| 3 | De corazón | HOTMART_OFERTA_CORAZON |

## Configuração na Vercel

Use a pasta que contém `vercel.json`, `api`, `server` e `public` como raiz do projeto. O diretório público é somente `public`. A função Node em `api/entrega.js` importa as artes limpas de `server`. Mantenha o repositório privado. Publicar a raiz inteira como arquivos estáticos exporia essas artes.

Além dos quatro códigos acima, defina as variáveis abaixo no ambiente de execução da Vercel. Mantenha os segredos fora do código e do navegador.

| Variável | Valor |
|---|---|
| HOTMART_CERTIFICADO | ID numérico do produto individual |
| HOTMART_CREDENCIAL | ID numérico da carteirinha |
| HOTMART_COLECCION | ID numérico do pacote dos quatro certificados |
| HOTMART_CLIENT_ID | Client ID da API Hotmart |
| HOTMART_CLIENT_SECRET | Client Secret da API Hotmart |
| HOTMART_BASIC | Credencial Basic da API Hotmart |

A função consulta o [histórico de vendas](https://developers.hotmart.com/docs/pt-BR/v1/sales/sales-history/) e verifica transação, e-mail, produto, situação APPROVED ou COMPLETE e, para o individual, o código da oferta. Ela também busca adicionais aprovados do mesmo e-mail, conferindo o identificador de conta quando disponível. Esses adicionais podem vir de compras anteriores. Se faltar algum item, o cliente pode usar “Consultar otra compra” com o HP do adicional. O acesso pode ser repetido por quem tiver o comprovante e o e-mail. Para produção, configure limites de requisições para a rota de verificação.

A foto em JPG, PNG ou WebP é opcional e processada no aparelho. O cliente pode ajustar o zoom e arrastar a foto na área da credencial ou manter o mascote. Ao recarregar, precisará selecionar a foto outra vez.

## Testes

- Rode `npm test` na raiz com Node.js 22 ou superior para testar as regras com respostas simuladas.
- Para visualizar apenas a demonstração, rode `python3 -m http.server 3000 --directory public`. Abra [o quiz](http://localhost:3000/) ou [a credencial de demonstração](http://localhost:3000/descarga/?demo=1&ver=credencial). O servidor estático não executa a API.
- Antes das vendas, valide a integração com comprovantes reais de cada oferta e dos dois adicionais. Confira o acesso após aprovação e o bloqueio de pagamentos pendentes ou reembolsados. Não use o parâmetro de demonstração no link de entrega.

## Mídia e demonstração


- O quiz guarda nome, respostas e seleção em `sessionStorage`, na aba do navegador. Não usa banco de dados. O botão “Volver a hacer el test” reinicia a experiência.
- As quatro bases de certificado, as capas e o fundo de tela de demonstração incluem “MUESTRA” nos próprios pixels. As imagens da demonstração podem ser baixadas com a marca.
- O botão de som do topo toca e pausa o hino em MP3. O áudio é local e continua entre etapas até o usuário pausar ou reiniciar o quiz. Foi usada a [versão do centenário disponibilizada em MP3 pelo clube](https://web.archive.org/web/20070717092807/http://www.chivascampeon.com/paginas/himno.php). Para substituir a gravação, troque o arquivo `public/assets/himno-chivas.mp3`.
- O clipe de [Chicharito no Tenor](https://tenor.com/view/dealwithit-chicharito-soccer-mexico-gif-5537903) toca sem áudio durante a revelação do perfil. Se não carregar, aparece o escudo. O site respeita a preferência por movimento reduzido.
- O clipe externo depende do acesso ao Tenor e transmite dados de conexão a esse serviço. Verifique os direitos de uso comercial do [escudo](https://en.wikipedia.org/wiki/File:Guadalajara_CD.svg), da música, das imagens e do vídeo antes da campanha. As fontes em assets têm licenças incluídas.

