# Arquitetura

## Visão geral

```
Holyrics ou simulador
        |
     server ----- WebSocket ----- web (computador e celular)
        |
  processo de saída DMX
        |
  emulador | Art-Net
```

## Pacotes

| Pacote | Responsabilidade | Depende de |
| --- | --- | --- |
| `packages/core` | Tipos, motor de luz, perfis de música, validação, contrato de comandos | nenhum |
| `apps/server` | Estado ao vivo, comandos, persistência, Holyrics, HTTP, WebSocket, saída DMX | `core` |
| `apps/web` | Interface React | `core` |
| `apps/desktop` | Janela Electron e instalador | `server`, `web` |

`core` não usa APIs de Node nem do DOM.

## Comunicação

- Comandos: contrato tipado em `packages/core/src/commands.ts`. O servidor valida todos os argumentos.
- Estado: o servidor envia `hello`, `db` e `live` em JSON.
- Sinal DMX: quadros binários de 512 bytes, 20 por segundo.
- Clientes fora do computador local entram com PIN.

## Saída DMX

- 40 quadros por segundo, em processo separado, reiniciado em caso de falha.
- Drivers em `apps/server/src/output/drivers.ts`, com a interface `send` e `close`.
- O splitter repete o mesmo sinal em todas as saídas. O endereço DMX identifica cada luz.

## Regras de luz

- Bloco sem luz própria herda a do bloco anterior.
- O slide é localizado pelo texto e, depois, pelo número.
- Com "Seguir a cor do slide", o fundo do slide define a luz das músicas sem perfil personalizado. Fundo sem cor usa o perfil automático ou mantém a luz.
- O telão do mapa mostra a página de slides do plugin do Holyrics, quando há link configurado, ou o texto do slide.
- Slide vazio, preto ou final mantém a luz atual.
- Prioridade: blackout, canais presos, ajuste manual, perfil personalizado, cor do slide, perfil automático.
- No automático, mudança manual de cor, efeito ou cena vale até a luz automática mudar ou a música trocar.
- Com o automático desligado, os slides não mudam a luz.
- Canais presos valem até serem soltos ou o automático ser religado.
- Intensidade e blackout não afetam o automático.
- Blackout zera todos os canais, exceto pan e tilt.
- Alternado e Strobo atuam nos PAR LEDs. Com os PAR apagados, atuam nos grupos acesos.
- Holyrics sem resposta por 5 segundos no automático, sem ajuste manual, ativa a cena Frente do palco.

## Entrega

GitHub Actions executa tipos, testes e build, gera `LumaSync-Setup.exe` e valida a instalação no Windows. Tags `v*` publicam uma Release.
