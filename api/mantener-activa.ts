/// <reference types="node" />
// Tarea programada de Vercel (vercel.json → "crons", una vez al día): hace una lectura real a la base de datos
// de Supabase (una fila de categories, tabla que ya existe y cuya política "Public read categories" permite
// leer con la clave pública) para que el plan gratis no pause el proyecto por inactividad. No abre permisos
// nuevos. Si el proyecto ya estaba pausado, esto no lo reactiva: hay que restaurarlo en el dashboard.
//
// Vercel manda "Authorization: Bearer <CRON_SECRET>" en cada ejecución; sin esa clave responde 401, para que
// nadie más pueda dispararla.
export async function GET(request: Request): Promise<Response> {
  const secreto = process.env.CRON_SECRET
  if (!secreto || request.headers.get('authorization') !== `Bearer ${secreto}`) {
    return new Response('No autorizado', { status: 401 })
  }

  const url = process.env.VITE_SUPABASE_URL
  const clave = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !clave) {
    return new Response('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY', { status: 500 })
  }

  const respuesta = await fetch(`${url}/rest/v1/categories?select=id&limit=1`, {
    headers: { apikey: clave },
  })
  const cuerpo = await respuesta.text()
  // Un error aquí queda en los logs de la función en Vercel.
  return new Response(`Supabase respondió ${respuesta.status}: ${cuerpo}`, { status: respuesta.ok ? 200 : 502 })
}
