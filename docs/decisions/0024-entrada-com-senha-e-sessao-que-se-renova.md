# 0024 — Nome e senha opcionais e sessão que se renova

Data: 2026-12-22\
Estado: pedida pelo autor em 2026-12-22 ("um sistema de login mais seguro para garantir que os usuários não percam suas contas"; "algo simples, sem muita chatice"); desenho desta entrega\
Substitui, na ADR 0005, o prazo absoluto de 30 dias e a revogação pelo antecessor imediato. O resto da 0005 e a 0003 continuam valendo.

## Contexto

Uma conta sem Código do Reino podia se perder de três jeitos, nenhum deles por culpa do jogador:

1. a sessão vencia 30 dias depois de criada, mesmo para quem entrava todo dia;
2. se a resposta de uma renovação se perdia na rede, a tentativa seguinte era lida como roubo e revogava a sessão;
3. o navegador apagava os dados do site (limpeza, troca de aparelho; o Safari faz isso com sites sem uso por alguns dias).

## Decisão

- **Sessão de um ano sem uso.** Cada renovação recomeça a contagem. A migração `0004` estende as sessões ainda abertas. O histórico de tokens usados guarda 30 dias, mais o antecessor direto do atual.
- **Renovação que se perdeu.** Cada refresh token registra de qual veio. O antecessor direto é aceito enquanto o sucessor não tiver sido usado: o sucessor é aposentado e sai outro. Qualquer outro token usado revoga a sessão, inclusive o sucessor aposentado.
- **Nome e senha, opcionais.** "Jogar agora" continua sem cadastro. Em Conta, o jogador escolhe um nome (3 a 24; acento e maiúscula não contam) e uma senha (8 ou mais). Sem e-mail e sem regra de símbolos.
- **Guarda.** scrypt de `node:crypto` (N = 2^15, r = 8, p = 1, sal de 16 bytes), sem dependência nova. Senha e hash não aparecem em resposta nem em registro.
- **Entrada.** Nome desconhecido, senha errada e conta excluída têm a mesma resposta e o mesmo custo. Limites: 30 por hora por endereço, 10 erros em 15 minutos por nome e duas senhas conferidas por vez, com fila de 20. O segundo fecha só a entrada; quem já joga não é afetado.
- **Senha esquecida.** Quem ainda tem uma sessão põe outra, sem dizer a antiga. Quem não tem usa o Código do Reino. Sem os dois não há volta, e o app avisa ao guardar a senha.
- **Lembrete** uma vez, 48 h depois, a quem não tem nenhuma forma de voltar. Quem dispensou o antigo vê este uma vez.

## O que se aceita em troca

- Quem copiar um refresh token usado pode tomar a sessão se agir antes da próxima renovação do dono. O dono é desconectado e a sessão, revogada, na renovação seguinte. Antes, a cópia revogava os dois na hora.
- Nesse intervalo, quem copiou pode pôr nome e senha numa conta que não os tinha e continuar entrando depois. Copiar o token já exige acesso ao navegador do dono. Desde 2026-12-23, "Sair dos outros aparelhos", em Conta, encerra essa cópia; a senha e o Código do Reino continuam valendo e se trocam à parte.
- Uma sessão esquecida em aparelho alheio dura mais. "Sair desta máquina" continua revogando; trocar a senha não derruba as outras sessões; para isso há "Sair dos outros aparelhos" (`POST /auth/logout-others`).
- Dizer que um nome está em uso revela que ele existe. É o preço de escolher o próprio nome; o nome não aparece para outros jogadores.
- O freio por nome fica na memória do servidor: com mais de uma instância, vale por instância.
