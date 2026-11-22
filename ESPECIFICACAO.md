# Loop — Especificação do projeto

**Disciplina:** Programação para Dispositivos Móveis em Android — Centro Universitário Estácio Amazonas
**Aluna:** Beatriz Barreto
**Tecnologia:** React Native (Expo SDK 57), TypeScript

> **Legenda de situação:** ✅ implementado e testado · 🔜 previsto para a Entrega Final (26/11/2026) · ❓ a confirmar

## 1. Descrição do projeto

O **Loop** é um aplicativo Android de estudos baseado em **decks de flashcards**. O usuário cria decks com cartões de pergunta (frente) e resposta (verso) e os estuda no próprio celular, mesmo sem internet. Está previsto que o usuário tenha uma conta e um perfil público, e que possa seguir outros usuários, ver os decks públicos de quem segue e copiar um deck para a sua própria conta, formando uma pequena rede social de estudos.

## 2. Escopo por entrega

| Entrega | Conteúdo |
|---|---|
| **Entrega 2 (05/11/2026)** | Navegação entre telas, interface em Material Design, decks e cartões com regras de negócio, estudo de um deck, persistência em SQLite e testes de unidade |
| **Entrega Final (26/11/2026)** | Cadastro e autenticação, criptografia de dados sensíveis, conexão com API remota, perfil público e camada social |

## 3. Requisitos funcionais

| Cód. | Requisito | Situação |
|---|---|---|
| RF01 | Cadastrar usuário | 🔜 |
| RF02 | Autenticar usuário por e-mail e senha e/ou OAuth2 (Google, GitHub) | 🔜 |
| RF03 | Criar, listar, editar e excluir decks | ✅ |
| RF04 | Criar, listar, editar e excluir cartões de um deck | ✅ |
| RF05 | Estudar (revisar) um deck, avaliando cada cartão como *Errei*, *Quase* ou *Acertei* | ✅ |
| RF06 | Marcar um deck como público ou privado | ✅ (o campo existe; o efeito sobre outros usuários depende de RF01 e RF02) |
| RF07 | Manter um perfil público do usuário | 🔜 |
| RF08 | Seguir e deixar de seguir outros usuários | 🔜 |
| RF09 | Ver os decks públicos de quem o usuário segue | 🔜 |
| RF10 | Copiar um deck de outro usuário para a própria conta | 🔜 |
| RF11 | Sincronizar dados com uma API remota | 🔜 |
| RF12 | Buscar decks públicos por matéria (proposta em discussão) | ❓ |

## 4. Requisitos não funcionais

| Cód. | Requisito | Situação |
|---|---|---|
| RNF01 | Interface seguindo o guia Material Design (React Native Paper) | ✅ |
| RNF02 | Navegação entre pelo menos 3 telas (abas e pilha) | ✅ (6 telas) |
| RNF03 | Persistência de dados estruturados em banco de dados (SQLite) | ✅ |
| RNF04 | Os decks e cartões ficam disponíveis sem conexão com a internet | ✅ |
| RNF05 | Testes automatizados (no mínimo de unidade) | ✅ |
| RNF06 | Rotinas de criptografia de dados sensíveis | 🔜 |
| RNF07 | Consumo de APIs e serviços web | 🔜 |

## 5. Regras de negócio

| Cód. | Regra | Situação |
|---|---|---|
| RN01 | O e-mail do usuário deve ser único | 🔜 |
| RN02 | A senha deve ter no mínimo 8 caracteres e ser guardada com hash | 🔜 |
| RN03 | Um deck só pode ser editado ou excluído pelo seu criador | 🔜 |
| RN04 | Todo deck é público ou privado; **o padrão é privado** | ✅ |
| RN05 | A cópia de um deck é independente do original | 🔜 |
| RN06 | Um usuário não pode seguir a si mesmo | 🔜 |
| RN07 | Todo cartão pertence a exatamente um deck que existe | ✅ |
| RN08 | Dados sensíveis são criptografados em trânsito e em repouso | 🔜 |
| RN09 | O título do deck é obrigatório e tem no máximo 60 caracteres | ✅ |
| RN10 | A frente e o verso do cartão são obrigatórios | ✅ |
| RN11 | Ao excluir um deck, todos os seus cartões também são excluídos | ✅ |
| RN12 | O resultado de uma sessão de estudo é mostrado ao final, mas **não é gravado** | ✅ |

## 6. Casos de uso

### UC01 — Cadastrar usuário 🔜
- **Ator:** visitante.
- **Fluxo principal:** 1. O visitante informa os dados de cadastro. 2. O sistema valida os dados (RN01 e RN02). 3. O sistema cria a conta, guardando a senha com hash. 4. O usuário passa a poder se autenticar.
- **Exceções:** **E1.** E-mail já cadastrado: o sistema recusa e informa o motivo. **E2.** Senha com menos de 8 caracteres: o sistema recusa e informa o motivo.
- *Os campos exatos do cadastro ainda serão definidos.* ❓

### UC02 — Autenticar usuário 🔜
- **Ator:** usuário cadastrado.
- **Fluxo principal:** 1. O usuário informa e-mail e senha. 2. O sistema confere as credenciais. 3. O sistema inicia a sessão e abre as telas do app.
- **Alternativo:** **A1.** Entrar com conta Google ou GitHub (OAuth2).
- **Exceção:** **E1.** Credenciais inválidas: o sistema informa o erro e não inicia a sessão.

### UC03 — Criar deck ✅
- **Ator:** usuário.
- **Pré-condição:** app aberto.
- **Fluxo principal:** 1. Na aba *Meus decks*, o usuário toca em *Novo deck*. 2. Informa o título, a descrição (opcional) e escolhe se o deck é público (o padrão é privado). 3. Toca em *Salvar*. 4. O sistema valida (RN09), grava o deck e volta à lista, onde ele aparece.
- **Alternativos:** **A1.** Editar um deck: nos detalhes do deck, *Editar* abre o formulário já preenchido, e ao salvar o deck é atualizado. **A2.** Excluir um deck: nos detalhes, *Excluir* pede confirmação e, ao confirmar, apaga o deck e seus cartões (RN11).
- **Exceções:** **E1.** Título vazio: aparece "O título do deck é obrigatório." **E2.** Título com mais de 60 caracteres: aparece a mensagem do limite. **E3.** Falha ao gravar: aparece "Não foi possível salvar o deck."

### UC04 — Adicionar cartão ao deck ✅
- **Ator:** usuário.
- **Pré-condição:** o deck existe.
- **Fluxo principal:** 1. Nos detalhes do deck, o usuário toca em *Novo cartão*. 2. Informa a frente (pergunta) e o verso (resposta). 3. Toca em *Salvar*. 4. O sistema valida (RN07 e RN10), grava o cartão e volta aos detalhes, onde ele aparece na lista.
- **Alternativo:** **A1.** Ao tocar em um cartão da lista, o usuário pode editá-lo ou excluí-lo.
- **Exceções:** **E1.** Frente vazia: "A frente do cartão é obrigatória." **E2.** Verso vazio: "O verso do cartão é obrigatório." **E3.** Deck inexistente: "Deck não encontrado."

### UC05 — Estudar deck ✅
- **Ator:** usuário.
- **Pré-condição:** o deck tem pelo menos um cartão (sem cartões, o botão *Estudar* fica desabilitado).
- **Fluxo principal:** 1. Nos detalhes do deck, o usuário toca em *Estudar*. 2. O sistema mostra a pergunta do primeiro cartão e o progresso (n de N). 3. O usuário toca no cartão para virá-lo e ver a resposta. 4. Escolhe *Errei*, *Quase* ou *Acertei*. 5. O sistema passa ao próximo cartão. 6. Ao final, mostra o resumo da sessão (RN12).
- **Alternativos:** **A1.** *Estudar de novo* reinicia a sessão no primeiro cartão. **A2.** *Voltar ao deck* retorna aos detalhes.
- **Exceção:** **E1.** Deck sem cartões: aparece "Este deck ainda não tem cartões para estudar."

### UC06 — Seguir usuário 🔜
- **Ator:** usuário autenticado.
- **Fluxo principal:** 1. O usuário abre o perfil público de outro usuário. 2. Toca em *Seguir*. 3. O sistema registra que o usuário passou a seguir o outro.
- **Alternativo:** **A1.** Deixar de seguir.
- **Exceção:** **E1.** Tentar seguir a si mesmo: o sistema recusa (RN06).

### UC07 — Copiar deck de outro usuário 🔜
- **Ator:** usuário autenticado.
- **Fluxo principal:** 1. O usuário vê um deck público de alguém que segue. 2. Toca em *Copiar deck*. 3. O sistema cria na conta do usuário um novo deck com os mesmos cartões, independente do original (RN05).
- **Exceção:** **E1.** Deck privado: a cópia não é permitida. ❓

## 7. Modelo de dados atual (SQLite)

**decks**

| Campo | Tipo | Observação |
|---|---|---|
| id | inteiro | chave primária, autoincremento |
| titulo | texto | obrigatório |
| descricao | texto | opcional |
| publico | inteiro (0 ou 1) | obrigatório, padrão 0 (privado) |
| criado_em | texto | data e hora de criação, obrigatório |

**cartoes**

| Campo | Tipo | Observação |
|---|---|---|
| id | inteiro | chave primária, autoincremento |
| frente | texto | obrigatório |
| verso | texto | obrigatório |
| id_deck | inteiro | chave estrangeira para `decks.id`, com exclusão em cascata |

Um deck tem muitos cartões, e cada cartão pertence a exatamente um deck. As tabelas de usuário e de seguidores serão acrescentadas na Entrega Final, junto com o cadastro e o "seguir".
