# LumaSync

<p align="left">
  <strong>Controle automático e manual de iluminação de palco (DMX / Art-Net) sincronizado em tempo real com o Holyrics.</strong>
</p>

<p align="left">
  <img alt="Platform" src="https://img.shields.io/badge/Windows-10%20%7C%2011%20(x64)-0078D6?logo=windows&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Holyrics" src="https://img.shields.io/badge/Holyrics-2.21%2B-1f2937" />
  <img alt="Protocol" src="https://img.shields.io/badge/DMX-Art--Net-111827" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-c6f24e?labelColor=0b0f14" />
</p>

---

O **LumaSync** acompanha a apresentação ativa no Holyrics e controla automaticamente as luzes do palco de acordo com o slide atual — sem abrir mão da intervenção manual rápida pelo computador ou celular na rede local.

Ideal para igrejas, bandas, eventos e auditórios que já usam o Holyrics e querem iluminação sincronizada sem depender de mesas complexas durante a apresentação.

## Principais recursos

- **Sincronização em tempo real:** identifica o slide pelo texto (com fallback por número) e respeita a cor de fundo quando habilitado.
- **Automático com override manual:** assuma cor, efeito, cena ou canais específicos na hora sem travar o fluxo do evento.
- **Segurança em caso de falha:** se o Holyrics ficar sem resposta por 5 segundos no modo automático (sem ajuste manual ativo), aciona automaticamente a cena **Frente do palco**.
- **Controle multi-dispositivo:** interface web responsiva para computador e celular (acesso remoto protegido por PIN).
- **Saída DMX isolada:** processo dedicado com reinício automático em caso de queda, compatível com **Art-Net** e emulador local.

## Requisitos

- **Windows 10 ou 11** (64 bits)
- **Holyrics 2.21+** com o **API Server** ativado
- **Node.js 24+** *(apenas para desenvolvimento)*

## Instalação

1. Baixe o instalador `LumaSync-Setup.exe` na página de [Releases](../../releases).
2. Execute o instalador e abra o **LumaSync**.
3. Para controlar pelo celular, libere o aplicativo no Firewall do Windows **apenas para redes privadas**.

## Configuração rápida

1. **Configurações:** selecione `Holyrics`, informe o endereço e o token com as permissões `GetCurrentPresentation` e `GetSongs`.
2. **Músicas:** clique em **"Buscar do Holyrics"** para importar seu repertório.
3. **Palco:** defina o endereço DMX e os canais de cada equipamento (PAR LEDs, moving heads, etc.).

## Desenvolvimento local

```sh
git clone [https://github.com/](https://github.com/)<seu-usuario>/lumasync.git
cd lumasync
npm install
npm run dev
