# 🔥 Espetinho do Guin

Sistema web do Espetinho do Guin (organização Ângela e Waguinho), feito para
os clientes fazerem pedidos pelo celular e, nas próximas camadas, para o
negócio controlar vendas, contas, estoque e funcionários.

**App no ar:** https://espetinho-do-guin.web.app
O cliente abre só pelo link ou QR code, sem baixar aplicativo.

## O que já funciona

- Cardápio com 10 sabores de espetinho a R$ 9,00
- Controles de quantidade (− / +) e total do pedido na tela
- Telinha de revisão: confirmar, alterar ou cancelar
- Nome do cliente e escolha entre retirada no local ou entrega
  (o campo de endereço aparece só na entrega)
- Envio do pedido montado para o WhatsApp do espetinho
- Layout responsivo: celular, tablet e computador
- Gravação de cada pedido no Firestore (coleção `pedidos_app`)
- Área administrativa com login por e-mail e senha (`admin.html`), com botão de redefinir senha
- Painel administrativo com menu lateral e dashboard do dia (apurado, pedidos, app × balcão), lista de pedidos de hoje e lançamento manual de venda do balcão com forma de pagamento
- Fechamento do dia com funcionários: lançamento de quem trabalhou e quanto recebe, com a sobra calculada (apurado − funcionários)
- Contas a pagar e a receber com vencimento, baixa (paguei/recebi) mantendo histórico e exclusão com confirmação
- Estoque de espetinhos prontos por sabor, com registro de entrada e aviso de acabando
- Cardápio completo: espetinhos, sopas, sucos, sobremesas e pão de alho com preço; pratos e acompanhamentos aguardando valores
- Cadastro de funcionários com diária, ligado ao fechamento do dia
- Baixa automática do estoque nas vendas do balcão e do app
- Tela de confirmação “Pedido enviado!” no cardápio

## Tecnologias

- HTML, CSS e JavaScript (sem framework)
- Firebase Hosting (publicação)
- Cloud Firestore (banco de dados dos pedidos)
- VS Code como editor

## Como publicar uma atualização

Salvar os arquivos e rodar no terminal, dentro da pasta do projeto:

    firebase deploy --only hosting

O link continua o mesmo: https://espetinho-do-guin.web.app

## Próximas camadas (nessa ordem)

1. Fechamento do dia, caixa e contas a pagar/receber
2. Estoque
3. Funcionários
4. Notas e comprovantes
5. Relatórios e planilhas
6. QR code por mesa e comanda digital

## Documentação

A documentação detalhada fica na pasta `docs/` e é atualizada a cada camada.