# LumaSync

Controle da luz do palco sincronizado com os slides do Holyrics.

## Requisitos

- Windows 10 ou 11, 64 bits
- Holyrics 2.21 ou superior, com o API Server ligado
- Desenvolvimento: Node 24 ou superior

## Instalação

Baixe `LumaSync-Setup.exe` em Releases e execute. O acesso pelo celular exige liberar o aplicativo no firewall para redes privadas.

## Configuração

1. **Configurações:** selecione Holyrics e informe endereço e token (permissões `GetCurrentPresentation` e `GetSongs`).
2. **Músicas:** selecione "Buscar do Holyrics".
3. **Palco:** ajuste endereço DMX e canais de cada luz.

## Desenvolvimento

```sh
npm install
npm run dev
```

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor em `:8080` e interface em `:5173` |
| `npm run typecheck` | Verificação de tipos |
| `npm test` | Testes |
| `npm run build` | Build de produção |
| `npm run app` | Aplicativo desktop |
| `npm run dist:win` | Instalador do Windows |

Arquitetura: [docs/architecture.md](docs/architecture.md)
