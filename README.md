# Loop

Aplicativo Android de estudos com **decks de flashcards**, desenvolvido em React Native (Expo) como trabalho prático da disciplina **Programação para Dispositivos Móveis em Android** (Centro Universitário Estácio Amazonas).

A especificação completa (requisitos, regras de negócio e casos de uso) está em [`ESPECIFICACAO.md`](./ESPECIFICACAO.md).

## O que o app faz hoje

- Criar, editar e excluir **decks** (público ou privado; privado por padrão).
- Criar, editar e excluir **cartões** (frente e verso) dentro de um deck.
- **Estudar** um deck: o cartão mostra a pergunta, o usuário vira o cartão e responde *Errei*, *Quase* ou *Acertei*; ao final aparece o resumo da sessão.
- Os dados ficam salvos em um banco **SQLite** no próprio aparelho e continuam disponíveis depois de fechar o app, sem internet.

Ainda **não implementado** (previsto para a Entrega Final): cadastro e login, criptografia de dados sensíveis, conexão com API remota, perfil público, seguir usuários e copiar decks de outros usuários. O estado de cada item está na especificação.

## Tecnologias

| Item | Versão |
|---|---|
| Expo (SDK) | 57 (`expo ~57.0.15`) |
| React Native / React | 0.86.2 / 19.2.3 |
| Linguagem | TypeScript |
| Navegação | React Navigation (abas e pilha) |
| Interface | React Native Paper (Material Design) |
| Banco de dados | SQLite (`expo-sqlite`) com Drizzle ORM |
| Testes | Jest, jest-expo e React Native Testing Library |

## Como executar

### Pré-requisitos

- **Node.js** instalado.
- Um celular Android com o app **Expo Go** na versão que suporta o **SDK 57**. Atenção: a versão do Expo Go da loja pode ser mais nova (SDK 58) e não abre este projeto. Nesse caso, instale a versão compatível em <https://expo.dev/go> (escolha SDK 57 e a plataforma Android).
- Computador e celular na **mesma rede Wi-Fi**, com os **dados móveis do celular desligados**.

### Passos

1. Clone o repositório e entre na pasta do projeto (a que contém o `package.json`):
   ```
   git clone <URL-DO-REPOSITORIO>
   cd <pasta-do-projeto>
   ```
2. Instale as dependências com as versões exatas do `package-lock.json`:
   ```
   npm ci
   ```
3. Inicie o servidor de desenvolvimento:
   ```
   npx expo start
   ```
4. Abra o Expo Go no celular e escaneie o QR code que aparece no terminal. A primeira abertura demora alguns minutos, porque o app inteiro é empacotado.

Não é necessário instalar o Android SDK nem um emulador. A geração de um instalador APK não faz parte desta entrega.

### Como testar o app

1. Na aba **Meus decks**, toque em **Novo deck**, informe o título e salve.
2. Abra o deck e toque em **Novo cartão** para adicionar alguns cartões.
3. Toque em **Estudar**, vire os cartões e responda.
4. Feche o app por completo e abra de novo: o deck e os cartões continuam lá.

### Testes automatizados

```
npx jest
```

Neste momento o projeto tem **9 suítes e 43 testes de unidade e de tela**, que cobrem as regras de negócio dos decks e cartões, as migrações do banco, as telas e a navegação entre elas.

## Estrutura do projeto

```
index.ts                  ponto de entrada (registra o App)
src/
  App.tsx                 provedores (tema) e inicialização do banco
  navigation/             abas (Tabs.tsx) e pilha de telas (Stack.tsx)
  screens/                telas: Decks, DeckForm, DeckDetalhes, CartaoForm, Estudar, Perfil
  domain/decks/           regras de negócio (DeckService)
  data/
    models/               modelos (Deck, Cartao)
    repositories/         contrato de acesso a dados
    drizzle/              esquema, migrações, conexão SQLite e repositório
  ui/themes/              tema Material Design do app
  utils/                  funções auxiliares e utilitários de teste
```

A regra de negócio fica em `domain`, separada das telas e do banco, o que permite testá-la sem SQLite.

## Dificuldades encontradas

- **Versão do Expo Go.** O projeto usa o SDK 57 e o Expo Go da loja era do SDK 58, então o app não abria. A solução foi instalar o Expo Go compatível com o SDK 57.
- **Navegação.** Na forma de configuração estática do React Navigation, as telas recebem `route`, mas **não** recebem `navigation` por propriedades. O erro só apareceu no celular (`Cannot read property 'navigate' of undefined`). A correção foi usar o hook `useNavigation()`, e foram acrescentados testes que navegam de verdade entre as telas.
- **Rede.** Com os dados móveis do celular ligados, o Expo Go não conseguia baixar o app do computador (`java.io.IOException`).
- **Ambiente de desenvolvimento.** Com o projeto dentro de uma pasta sincronizada pelo OneDrive, o servidor do Expo caiu com erros `TreeFS` e a pasta `node_modules` ficou incompleta. A solução foi reinstalar as dependências (`npm ci`) e, enquanto o problema persistiu, iniciar o Expo com a variável `CI=1`, que desliga o vigia de arquivos.
- **Testes lentos.** Um ambiente de testes configurado para navegador (`jsdom`) e o limite padrão de 5 segundos faziam os testes falhar por tempo esgotado. Foram ajustados o ambiente e o limite (`testTimeout: 30000`).
- **Estrutura do projeto.** O projeto foi criado com expo-router, mas o padrão adotado nas aulas usa `App.tsx` com React Navigation, e a estrutura foi migrada.
- **Banco de dados.** O SQLite não aplica chaves estrangeiras por padrão. Foi ligado `PRAGMA foreign_keys` e a exclusão de um deck apaga explicitamente os seus cartões.
