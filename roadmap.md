# Estabilização do WhatsApp

## Economia sem interromper os envios

- [x] Consultar consumo registrado e disponibilidade das medições do Cloud
- [x] Eliminar consultas periódicas da edição de canal com a página escondida, preservando atualização visível
- [x] Testar consultas visíveis, ocultas e concorrentes — 11 testes passaram, incluindo proteção contra envios duplicados
- [ ] Validar tela dos grupos com a conta real — bloqueado: login indisponível enquanto o Cloud inicia
- [ ] Concluir a pausa do agendamento do Instagram — bloqueado: Cloud ainda indisponível após reativação
- [ ] Medir consumo e consultas após publicação — bloqueado: Cloud indisponível e publicação pendente

## Estabilização anterior (verificação depende do Cloud e da Evolution disponíveis)

- [x] Eliminar definitivamente consultas grandes que causam “Bad Request” nos grupos
- [x] Validar proteção contra envios duplicados após a correção
- [ ] Padronizar origem e ordem de inicialização do Quick Tunnel
- [ ] Tornar o watcher capaz de validar origem e recuperar o túnel
- [ ] Corrigir timeouts, cancelamentos e recuperação de socket Evolution
- [ ] Unificar health check no cliente central
- [ ] Adicionar testes de regressão e validar fluxos principais
