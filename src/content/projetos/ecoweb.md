---
title: EcoWeb
summary: Plataforma que conecta empresas com materiais reutilizáveis a pessoas interessadas em reaproveitá-los, com API, site e aplicativo.
order: 3
featured: true
role: Desenvolvimento completo da API, do site e do aplicativo
period:
  start: 2025-06
  end: 2026-11
periodBasis: repository
stack:
  - Node.js
  - Express
  - MongoDB
  - JWT
  - Swagger/OpenAPI
  - Docker
  - TypeScript
  - React
  - Next.js
  - React Native
  - Expo
links:
  repository: https://github.com/Project-EcoWeb/api
  website: https://github.com/Project-EcoWeb/web
  mobile: https://github.com/Project-EcoWeb/mobile
  demo: https://ecoweb-cop30.vercel.app/
diagram:
  caption: O site e o aplicativo usam a mesma API. As regras de acesso ficam em um só lugar.
  nodes:
    - { id: web, label: Site, detail: Next.js; empresas, col: 1, row: 1 }
    - { id: app, label: Aplicativo, detail: React Native com Expo, col: 1, row: 2 }
    - { id: api, label: API REST, detail: Express com JWT, col: 2, row: 1 }
    - { id: banco, label: MongoDB, detail: 'materiais, projetos e contas', col: 3, row: 1 }
  edges:
    - { from: web, to: api, label: HTTP }
    - { from: app, to: api, label: HTTP }
    - { from: api, to: banco, label: Mongoose }
publishable: true
---

## Problema

Empresas descartam materiais que ainda poderiam ser usados. Do outro lado, há pessoas procurando matéria-prima para projetos de reaproveitamento. O EcoWeb aproxima os dois lados.

## Minha participação

Desenvolvi o projeto completo, sozinho: a API, o site e o aplicativo.

## Solução

1. A empresa se cadastra no site e publica um material com quantidade, categoria e local.
2. A API valida os dados e associa o material à empresa autenticada.
3. Qualquer pessoa consulta os materiais publicados. Cadastrar, alterar e excluir exigem login.
4. No aplicativo, as pessoas buscam materiais, publicam projetos e guardam favoritos.

Algumas telas, como relatórios, caixa de entrada e chat, ainda usam dados de demonstração.

## Decisões técnicas

### Duas leituras para o mesmo material

A rota pública só encontra materiais com situação “publicado” e devolve uma lista fechada de campos. A rota do dono exige login e confere se o material pertence à empresa. Assim, um material pausado some para o público sem deixar de existir para quem o cadastrou.

### Uma API para dois clientes

O site e o aplicativo compartilham a mesma API, documentada com Swagger. A validação e as permissões não são repetidas em cada cliente.

## Evidências

### Site publicado

![Página inicial do EcoWeb, com a chamada para empresas cadastrarem materiais reutilizáveis](../../assets/projetos/ecoweb/site-inicio.png)

_Página inicial da demonstração pública._

### Publicar e consultar um material

Exemplo com dados fictícios. O status inicial é definido pela API.

```http
POST /materials HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Paletes de madeira",
  "description": "Paletes usados, em bom estado",
  "location": "Boa Vista",
  "quantity": 12,
  "category": "madeira",
  "unitOfMeasure": "unidade"
}
```

```http
HTTP/1.1 201 Created
```

Consultar um material inexistente ou que não está publicado tem a mesma resposta, para não revelar que ele existe:

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "message": "material not found"
}
```

O repositório também tem testes automatizados de serviços, validações e controladores.

## Aprendizados

- **Rota pública e rota do dono são contratos diferentes.** Separá-las deixa claro quais campos cada uma pode devolver.
- **401, 403 e 404 dizem coisas distintas.** Falta de login, falta de permissão e recurso não encontrado pedem reações diferentes do cliente.
- **Dois clientes testam o desenho da API.** O que está mal definido aparece mais cedo quando site e aplicativo dependem da mesma resposta.
- **A documentação precisa mudar junto com a rota.** Com o Swagger no repositório, as duas alterações entram na mesma revisão.

## Links

A API, o site e o aplicativo ficam em repositórios separados. A demonstração mostra o site.
