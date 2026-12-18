# Simulador CNPJ Técnico vs. Simples Nacional — CGM Contabilidade

Aplicação web educativa e simulador tributário desenvolvido para orientar profissionais autônomos e liberais sobre o **CNPJ Técnico (PFAE)** da Reforma Tributária (LC 214/2025) frente à abertura de empresa (**Simples Nacional**, **MEI** e enquadramento como **Nanoempreendedor**).

## Funcionalidades

- **Guia educativo**: explica o que é o CNPJ Técnico, o que muda em 2027 (CBS/IBS + NFS-e Nacional), o que permanece igual (IRPF/Carnê-Leão + INSS) e traz comparativo qualitativo PF vs. PJ.
- **Triagem rápida ("Eu preciso tirar o CNPJ Técnico?")**: avalia atividade, profissões regulamentadas, habitualidade e regras especiais (locação de imóveis próprios e motoristas/entregadores de aplicativo).
- **Simulador financeiro comparativo**:
  - Tabela comparativa linha a linha (`CPF + CNPJ Técnico` vs. `Empresa (Simples)`), com separação de CBS e IBS.
  - Alternância entre **2027 (Transição — 10,5% + ISS)** e **2033 (Pleno — 26,5% sem ISS)**.
  - Seleção opcional do teto **MEI / Nanoempreendedor** (`Lei vigente R$ 81 mil / R$ 40,5 mil` ou `Projeção 2027 R$ 110 mil / R$ 55 mil`).
  - Otimização automática de **Fator R (≥ 28%)**, deduções de **Livro Caixa**, **IRPF 2026 (Lei nº 15.270/2025)**, **INSS** e honorários contábeis.
  - Memória de cálculo detalhada expansível e exportação via impressão/PDF.

## Personalização

- **Dados do escritório (nome, CRC, telefone, endereço e honorário padrão):** `src/config/officeConfig.ts`
- **Parâmetros e tabelas tributárias:** `src/config/taxConfig.ts`

## Como executar localmente

```bash
npm install
npm run dev
```

## Testes e build

```bash
npm test
npm run build
```
