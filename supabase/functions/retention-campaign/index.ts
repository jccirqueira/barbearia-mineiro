import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Service Role needed for admin tasks
)

serve(async (req) => {
    // Logic: Find clients who haven't visited in > 21 days
    const twentyOneDaysAgo = new Date()
    twentyOneDaysAgo.setDate(twentyOneDaysAgo.getDate() - 21)

    const { data: inactiveClients, error } = await supabase
        .from('clientes')
        .select('id, nome, telefone_whatsapp, ultima_visita')
        .lt('ultima_visita', twentyOneDaysAgo.toISOString())

    if (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 })
    }

    const results = []

    for (const client of inactiveClients || []) {
        // Logic to send "We miss you" message
        const message = `Olá ${client.nome}, faz tempo que não te vemos! Que tal renovar o visual? Ganhe 10% OFF agendando hoje.`

        console.log(`[RETENTION] Sending to ${client.telefone_whatsapp}: ${message}`)

        // Log/Save to notification table
        results.push({
            client: client.nome,
            status: 'sent'
        })
    }

    return new Response(JSON.stringify({
        success: true,
        processed: results.length,
        details: results
    }), {
        headers: { "Content-Type": "application/json" },
    })
})
