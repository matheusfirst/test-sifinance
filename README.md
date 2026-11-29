# G5 | SiFinance - Sistema Inteligente de Finanças

## Informações Gerais

* **Disciplina:** TI II
* **Ano/Semestre:** 2026/2

## Alunos Integrantes da Equipe

* Mateus Arce Alves
* Matheus Henrique Lopes de Aquino

## Professores Responsáveis

* João Paulo Carneiro Aramuni

## Resumo

O SiFinance é um projeto que busca solucionar um dos maiores problemas presentes no cotidiano do brasileiro: a gestão de seu próprio dinheiro. Sabe-se que essa é uma tarefa difícil quando as horas são escassas e precisam ser utilizadas cuidadosamente, e é este o ponto que o SiFinance resolve, otimizando o tempo gasto para gerir as finanças e deixando mais tempo para o que realmente importa.

Gerenciador de dívidas, divisão salarial dinâmica, inteligência artificial que sabe suas dificuldades e alerta de dívidas em vencimento direto no seu Whatsapp, tudo em um só lugar, são apenas algumas das formas que o SiFinance utiliza para trazer tempo de volta ao relógio e, ainda, acelerar sua evolução financeira. 

## Problema

Segundo dados da Confederação Nacional do Comércio de Bens, Serviços e Turismo (CNC), no segundo semestre de 2026, ao menos 82% dos consumidores sofreram com algum tipo de endividamento próximo do vencimento. Além disso, quase 20% da população está inserida em uma jornada trabalho que exige mais de 40 horas de sua semana, segundo informações do governo brasileiro. 

Esses dados, quando relacionados, mostram que, no mínimo, 37 milhões de brasileiros, mesmo que quisessem ter um controle sobre seu patrimônio, teriam dificuldades pela falta de tempo útil que resta ao final de uma semana de trabalho, exigindo, então, uma solução direcionada e suscinta focada em oportunizar a estabilidade financeira para essa parcela do Brasil.   

## Solução Proposta

O SiFinance é uma aplicação Web que possui um ecossistema de soluções computacionais completo para finanças, trazendo as funcionalidades de maneira modularizada e categorizada, mas, principalmente, com segurança para quem utilizar. 

Conceitos computacionais utilizados:
- Algoritmos para cálculos de taxas, de impostos e de divisão salarial;
- Criação de dashboards com recursos de computação;
- Utilização de criptografia de dados;
- Integração com inteligência artificial.   

## Arquitetura da Solução

**Front-end:** com o SiFinance sendo uma solução financeira, é importante que a interface do usuário siga a mesma lógica. Por conta disso, foi decidido trazer simplicidade no front-end, escolhendo uma estruturação que visualmente traga uma experiência de segurança e de autonomia. Para otimizar esse processo, no entanto, foi decidido não trabalhar com framework CSS para a implementação da maior parte das telas, para que a estruturação do site seja mais flexível e condizente com as regras de negócio estabelecidas.

**Back-end:** para trazer o MVP de maneira mais rápida, foi optado por implementar as ações de processamento e de acesso aos dados diretamente no JavaScript, sem a criação de uma API destinada à execução das regras de negócio do SiFinance.

**Banco de dados:** em complementariedade com o tópico anterior, devido ao foco direto em interfaces gráficas, o banco de dados a ser utilizado terá como base o JSON Server, um serviço de distribuição de API simulada para mockagem de dados, contribuindo para um ambiente de MVP com mais ênfase em interfaces. 

**APIs:** o objetivo inicial é conectar APIs que contribuam para o consumo de dados já consolidados, como aquelas para sincronização das taxas básicas de juros, IPCA, investimentos de renda fixa (tesouro SELIC, por exemplo) e para atualização de bolsas de valores nacionais.  

**Algoritmos:** os algoritmos a serem modelados terão como base cálculos feitos muitas vezes de forma manual, como a divisão salarial, a estimativa do imposto de renda, de investimentos e a dedução de impostos, transformando-os em tarefas computacionais capazes de serem executadas definidamente e de maneira automatizada.

**Integrações:** a integração mais importante a ser aplicada no projeto é de uma ferramenta de inteligência artificial generativa para sua utilizaação em diferentes perocessos de usuários na utilização do site, como a resolução de dúvidas e sugestões sobre a situação financeira do cliente. 

## Tecnologias Utilizadas

* **Linguagens:** HTML, CSS, JavaScript
* **Frameworks/Bibliotecas:** Bootstrap
* **Banco de dados:** JSON Server (temporariamente)
* **Ferramentas:** Git, Figma, Miro, VS Code, Draw.io.

 