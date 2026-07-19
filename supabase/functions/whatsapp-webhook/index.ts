import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? ''
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const WHATSAPP_TOKEN = Deno.env.get('WHATSAPP_TOKEN') ?? ''
const PHONE_ID = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID') ?? ''
const VERIFY_TOKEN = Deno.env.get('WHATSAPP_VERIFY_TOKEN') ?? ''

const supabase = createClient(SUPABASE_URL, SERVICE_KEY)

// ─── Helpers ────────────────────────────────────────────

async function send(to: string, text: string) {
  const res = await fetch(
    `https://graph.facebook.com/v21.0/${PHONE_ID}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        text: { body: text },
      }),
    },
  )
  if (!res.ok) console.error('[SEND]', await res.text())
  return res
}

async function getConv(telefone: string) {
  const { data } = await supabase
    .from('conversas_whatsapp')
    .select('*')
    .eq('telefone', telefone)
    .maybeSingle()
  return data
}

async function upsertConv(
  telefone: string,
  etapa: string,
  dados: Record<string, unknown> = {},
) {
  await supabase.from('conversas_whatsapp').upsert({
    telefone,
    etapa,
    dados,
    updated_at: new Date().toISOString(),
  })
}

async function getServicos() {
  const { data } = await supabase
    .from('servicos')
    .select('id, nome, preco, duracao_minutos')
    .order('nome')
  return data || []
}

async function getBarbeiros() {
  const { data } = await supabase
    .from('perfis_barbeiros')
    .select('id, nome')
    .order('nome')
  return data || []
}

function formatTime(d: Date) {
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false })
}

function parseDate(text: string): Date | null {
  const lower = text.toLowerCase().trim()
  const hoje = new Date()
  if (lower === 'hoje') return hoje
  if (lower === 'amanhã' || lower === 'amanha') {
    const d = new Date(hoje)
    d.setDate(d.getDate() + 1)
    return d
  }
  const match = text.match(/^(\d{2})\/(\d{2})$/)
  if (match) {
    const d = new Date(hoje.getFullYear(), parseInt(match[2]) - 1, parseInt(match[1]))
    if (d >= hoje) return d
  }
  return null
}

function formatDateBR(d: Date) {
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

// ─── Slot calculation ──────────────────────────────────

async function getFreeSlots(
  data: Date,
  barbeiroId: string,
  duracaoMin: number,
): Promise<string[]> {
  const diaInicio = new Date(data)
  diaInicio.setHours(8, 0, 0, 0)
  const diaFim = new Date(data)
  diaFim.setHours(19, 0, 0, 0)

  const isoInicio = diaInicio.toISOString()
  const isoFim = diaFim.toISOString()

  const [agendamentos, bloqueios] = await Promise.all([
    supabase
      .from('agendamentos')
      .select('data_hora, servico_id')
      .eq('barbeiro_id', barbeiroId)
      .gte('data_hora', isoInicio)
      .lt('data_hora', isoFim)
      .in('status', ['pendente', 'confirmado'])
      .then((r) => r.data || []),
    supabase
      .from('horarios_indisponiveis')
      .select('data_inicio, data_fim')
      .eq('barbeiro_id', barbeiroId)
      .lt('data_inicio', isoFim)
      .gt('data_fim', isoInicio)
      .then((r) => r.data || []),
  ])

  const ocupado: { start: Date; end: Date }[] = []

  for (const a of agendamentos) {
    const start = new Date(a.data_hora)
    const end = new Date(start.getTime() + duracaoMin * 60000)
    ocupado.push({ start, end })
  }

  for (const b of bloqueios) {
    const start = new Date(b.data_inicio)
    const end = new Date(b.data_fim)
    ocupado.push({ start, end })
  }

  const slots: string[] = []
  let cursor = new Date(diaInicio)

  while (cursor.getTime() + duracaoMin * 60000 <= diaFim.getTime()) {
    const slotEnd = new Date(cursor.getTime() + duracaoMin * 60000)
    const conflito = ocupado.some(
      (o) => cursor < o.end && slotEnd > o.start,
    )
    if (!conflito) slots.push(formatTime(cursor))
    cursor = new Date(cursor.getTime() + 30 * 60000)
  }

  return slots
}

// ─── Flow handlers ──────────────────────────────────────

async function handleInicio(to: string, text: string) {
  if (text === '1') {
    const servicos = await getServicos()
    if (!servicos.length) {
      await send(to, 'Nenhum serviço disponível no momento.')
      return
    }
    const linhas = servicos.map((s, i) =>
      `${i + 1} - ${s.nome} (R$ ${Number(s.preco).toFixed(2).replace('.', ',')})`
    )
    await send(
      to,
      `Ótimo! Escolha o serviço:\n\n${linhas.join('\n')}\n\nDigite o número desejado.`,
    )
    await upsertConv(to, 'selecionando_servico', { servicos })
    return
  }

  if (text === '2') {
    const servicos = await getServicos()
    if (!servicos.length) {
      await send(to, 'Nenhum serviço cadastrado.')
      return
    }
    const linhas = servicos.map((s) =>
      `✂️ ${s.nome} — R$ ${Number(s.preco).toFixed(2).replace('.', ',')} (${s.duracao_minutos}min)`
    )
    await send(to, `Nossos preços:\n\n${linhas.join('\n')}\n\nDigite 0 para voltar ao menu.`)
    await upsertConv(to, 'menu', {})
    return
  }

  if (text === '3') {
    const servicos = await getServicos()
    const msg =
      `Funcionamos de Seg a Sáb, 08h às 19h.\n\n` +
      (servicos.length
        ? `Serviços:\n${servicos.map((s) => `• ${s.nome}`).join('\n')}`
        : '') +
      `\n\nDigite 1 para agendar ou 0 para menu.`
    await send(to, msg)
    await upsertConv(to, 'menu', {})
    return
  }

  await send(
    to,
    `👋 *Barbearia do Mineiro*\n\nEscolha uma opção:\n1 - Agendar horário\n2 - Ver preços\n3 - Ver horários de funcionamento\n\nDigite o número desejado.`,
  )
  await upsertConv(to, 'menu', {})
}

async function handleMenu(to: string, text: string) {
  if (text === '1') {
    const servicos = await getServicos()
    if (!servicos.length) {
      await send(to, 'Nenhum serviço disponível no momento.')
      return
    }
    const linhas = servicos.map((s, i) =>
      `${i + 1} - ${s.nome} (R$ ${Number(s.preco).toFixed(2).replace('.', ',')})`
    )
    await send(to, `Escolha o serviço:\n\n${linhas.join('\n')}\n\nDigite o número desejado.`)
    await upsertConv(to, 'selecionando_servico', { servicos })
    return
  }
  if (text === '2') {
    const servicos = await getServicos()
    const linhas = servicos.map((s) =>
      `✂️ ${s.nome} — R$ ${Number(s.preco).toFixed(2).replace('.', ',')} (${s.duracao_minutos}min)`
    )
    await send(to, `Nossos preços:\n\n${linhas.join('\n')}\n\nDigite 0 para voltar ao menu.`)
    return
  }
  if (text === '3') {
    await send(
      to,
      `Funcionamos de Seg a Sáb, 08h às 19h.\n\nDigite 1 para agendar ou 0 para voltar.`,
    )
    return
  }
  if (text === '0') {
    await handleInicio(to, '')
    return
  }
  await send(to, 'Opção inválida. Digite 1, 2 ou 3. Digite 0 para o menu inicial.')
}

async function handleSelecionandoServico(to: string, text: string, dados: any) {
  const servicos: any[] = dados.servicos || []
  const idx = parseInt(text) - 1
  if (isNaN(idx) || idx < 0 || idx >= servicos.length) {
    const linhas = servicos.map((s: any, i: number) =>
      `${i + 1} - ${s.nome} (R$ ${Number(s.preco).toFixed(2).replace('.', ',')})`
    )
    await send(to, `Opção inválida.\n\n${linhas.join('\n')}\n\nDigite o número correto.`)
    return
  }
  const servico = servicos[idx]
  const barbeiros = await getBarbeiros()
  if (!barbeiros.length) {
    await send(to, 'Nenhum barbeiro disponível no momento.')
    return
  }
  const linhas = barbeiros.map((b: any, i: number) => `${i + 1} - ${b.nome}`)
  await send(
    to,
    `*${servico.nome}* — R$ ${Number(servico.preco).toFixed(2).replace('.', ',')} — boa escolha!\n\nAgora escolha o barbeiro:\n\n${linhas.join('\n')}\n\nDigite o número desejado.`,
  )
  await upsertConv(to, 'selecionando_barbeiro', { servico, barbeiros })
}

async function handleSelecionandoBarbeiro(to: string, text: string, dados: any) {
  const barbeiros: any[] = dados.barbeiros || []
  const servico: any = dados.servico
  const idx = parseInt(text) - 1
  if (isNaN(idx) || idx < 0 || idx >= barbeiros.length) {
    const linhas = barbeiros.map((b: any, i: number) => `${i + 1} - ${b.nome}`)
    await send(to, `Opção inválida.\n\n${linhas.join('\n')}\n\nDigite o número correto.`)
    return
  }
  const barbeiro = barbeiros[idx]
  await send(
    to,
    `*${barbeiro.nome}* — ótimo!\n\nPara qual dia? (ex: hoje, amanhã, ou DD/MM)`,
  )
  await upsertConv(to, 'selecionando_data', { servico, barbeiro })
}

async function handleSelecionandoData(to: string, text: string, dados: any) {
  const data = parseDate(text)
  if (!data) {
    await send(to, 'Data inválida. Digite *hoje*, *amanhã* ou *DD/MM* (ex: 25/12).')
    return
  }
  const servico: any = dados.servico
  const barbeiro: any = dados.barbeiro
  const slots = await getFreeSlots(data, barbeiro.id, servico.duracao_minutos)

  if (!slots.length) {
    await send(
      to,
      `Infelizmente não há horários disponíveis para ${formatDateBR(data)} com *${barbeiro.nome}*. Tente outra data.`,
    )
    await upsertConv(to, 'selecionando_data', dados)
    return
  }

  const linhas = slots.map((s, i) => `${i + 1} - ${s}`)
  await send(
    to,
    `Horários disponíveis para *${formatDateBR(data)}* com *${barbeiro.nome}*:\n\n${linhas.join('\n')}\n\nDigite o número do horário desejado.`,
  )
  await upsertConv(to, 'selecionando_horario', {
    ...dados,
    data: data.toISOString(),
    slots,
  })
}

async function handleSelecionandoHorario(to: string, text: string, dados: any) {
  const slots: string[] = dados.slots || []
  const idx = parseInt(text) - 1
  if (isNaN(idx) || idx < 0 || idx >= slots.length) {
    const linhas = slots.map((s, i) => `${i + 1} - ${s}`)
    await send(to, `Opção inválida.\n\n${linhas.join('\n')}\n\nDigite o número correto.`)
    return
  }
  const horario = slots[idx]
  const servico: any = dados.servico
  const barbeiro: any = dados.barbeiro

  await send(
    to,
    `*Resumo do agendamento:*\n\n📅 Data: ${formatDateBR(new Date(dados.data))}\n⏰ Horário: ${horario}\n✂️ Serviço: ${servico.nome} (R$ ${Number(servico.preco).toFixed(2).replace('.', ',')})\n💈 Barbeiro: ${barbeiro.nome}\n\nDigite *1* para confirmar ou *0* para cancelar.`,
  )
  await upsertConv(to, 'confirmando', { ...dados, horario })
}

async function handleConfirmando(
  to: string,
  text: string,
  from: string,
  dados: any,
) {
  if (text !== '1') {
    await send(to, 'Agendamento cancelado. Digite *1* para começar de novo.')
    await upsertConv(to, 'inicio', {})
    return
  }

  const servico: any = dados.servico
  const barbeiro: any = dados.barbeiro
  const dataISO = new Date(dados.data)
  const [h, m] = dados.horario.split(':')
  dataISO.setHours(parseInt(h), parseInt(m), 0, 0)

  // Encontra ou cria cliente
  let cliente: any
  const { data: existente } = await supabase
    .from('clientes')
    .select('id, nome')
    .eq('telefone_whatsapp', from)
    .maybeSingle()

  if (existente) {
    cliente = existente
  } else {
    const { data: novo } = await supabase
      .from('clientes')
      .insert({
        nome: `WhatsApp ${from.slice(-4)}`,
        telefone_whatsapp: from,
      })
      .select()
      .single()
    cliente = novo
  }

  if (!cliente) {
    await send(to, 'Erro ao identificar cliente. Tente novamente.')
    return
  }

  await supabase.from('agendamentos').insert({
    cliente_id: cliente.id,
    servico_id: servico.id,
    barbeiro_id: barbeiro.id,
    data_hora: dataISO.toISOString(),
    status: 'pendente',
  })

  await send(
    to,
    `✅ *Agendamento confirmado!*\n\n📅 ${formatDateBR(dataISO)} às ${dados.horario}\n✂️ ${servico.nome}\n💈 ${barbeiro.nome}\n\nTe esperamos lá! 🙌`,
  )
  await upsertConv(to, 'finalizado', {})
}

async function handleFinalizado(to: string) {
  await send(to, 'Digite *1* para fazer um novo agendamento ou *0* para sair.')
  await upsertConv(to, 'menu', {})
}

// ─── Router ──────────────────────────────────────────────

async function processMessage(from: string, text: string) {
  const conv = await getConv(from)
  const etapa = conv?.etapa || 'inicio'
  const dados = (conv?.dados as Record<string, unknown>) || {}

  console.log(`[${from}] etapa=${etapa} text="${text}"`)

  switch (etapa) {
    case 'inicio':
      return handleInicio(from, text)
    case 'menu':
      return handleMenu(from, text)
    case 'selecionando_servico':
      return handleSelecionandoServico(from, text, dados)
    case 'selecionando_barbeiro':
      return handleSelecionandoBarbeiro(from, text, dados)
    case 'selecionando_data':
      return handleSelecionandoData(from, text, dados)
    case 'selecionando_horario':
      return handleSelecionandoHorario(from, text, dados)
    case 'confirmando':
      return handleConfirmando(from, text, from, dados)
    case 'finalizado':
      return handleFinalizado(from)
    default:
      await upsertConv(from, 'inicio', {})
      return handleInicio(from, text)
  }
}

// ─── Main ────────────────────────────────────────────────

serve(async (req) => {
  const { method, url } = req

  // ── Webhook verification (Meta) ──
  if (method === 'GET') {
    const u = new URL(url)
    const mode = u.searchParams.get('hub.mode')
    const token = u.searchParams.get('hub.verify_token')
    const challenge = u.searchParams.get('hub.challenge')

    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      return new Response(challenge, { status: 200 })
    }
    return new Response('Forbidden', { status: 403 })
  }

  // ── Incoming message ──
  if (method === 'POST') {
    const body = await req.json()

    const entry = body.entry?.[0]
    const change = entry?.changes?.[0]
    const value = change?.value

    // Se for status update (não é mensagem), ignorar
    if (value?.statuses) {
      return new Response('OK', { status: 200 })
    }

    const message = value?.messages?.[0]
    if (!message || message.type !== 'text') {
      return new Response('OK', { status: 200 })
    }

    const from = message.from
    const text = (message.text?.body || '').trim()

    // Evita loop se a própria barbearia enviar mensagem
    if (!from) return new Response('OK', { status: 200 })

    // Processa em background (não bloqueia resposta do webhook)
    processMessage(from, text)

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return new Response('Method not allowed', { status: 405 })
})
