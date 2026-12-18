/**
 * Configurações do Escritório de Contabilidade
 * ------------------------------------------------------------------
 * Edite os campos abaixo com os dados reais do seu escritório.
 * Todas as seções da página (cabeçalho, resultado e rodapé) usam
 * automaticamente estas informações.
 */

export const officeConfig = {
  /** Nome exibido no cabeçalho, relatório impresso e rodapé */
  name: 'CGM Contabilidade',

  /** Slogan ou subtítulo institucional curto */
  tagline: 'Consultoria Tributária e Planejamento para Profissionais e Empresas',

  /** Registro CRC opcional (deixe vazio '' se não quiser exibir) */
  crc: 'CRC-PE',

  /** Telefone / WhatsApp formatado para exibição */
  phoneDisplay: '(87) 00000-0000',

  /** Número somente dígitos com DDI (55) para link direto de WhatsApp (opcional) */
  whatsappNumber: '5587000000000',

  /** Endereço completo do escritório */
  address: 'Preencha aqui o endereço do escritório — Serra Talhada/PE',

  /** Horário de atendimento */
  businessHours: 'Segunda a Sexta, das 08h00 às 18h00',

  /** Honorário mensal padrão sugerido na simulação do Simples Nacional (R$) */
  defaultMonthlyAccountingFee: 350,
} as const;
