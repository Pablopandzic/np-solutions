import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: 'Falta configurar RESEND_API_KEY en Vercel.' },
        { status: 500 }
      );
    }

    const formData = await req.formData();

    // Campo anti-spam
    if (String(formData.get('website') ?? '').trim() !== '') {
      return NextResponse.json({ ok: true });
    }

    const nombre = String(formData.get('nombre') ?? '').trim();
    const empresa = String(formData.get('empresa') ?? '').trim();
    const cargo = String(formData.get('cargo') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const telefono = String(formData.get('telefono') ?? '').trim();
    const ubicacion = String(formData.get('ubicacion') ?? '').trim();
    const servicio = String(formData.get('servicio') ?? '').trim();
    const material = String(formData.get('material') ?? '').trim();
    const cantidad = String(formData.get('cantidad') ?? '').trim();
    const plazo = String(formData.get('plazo') ?? '').trim();
    const mensaje = String(formData.get('mensaje') ?? '').trim();

    if (!nombre || !email || !telefono) {
      return NextResponse.json(
        { ok: false, error: 'Completá nombre, correo y teléfono.' },
        { status: 400 }
      );
    }

    const archivos = formData
      .getAll('archivos')
      .filter((v): v is File => v instanceof File && v.size > 0);

    const attachments = await Promise.all(
      archivos.map(async (file) => ({
        filename: file.name,
        content: Buffer.from(await file.arrayBuffer()).toString('base64'),
      }))
    );

    const texto = [
      `Nueva solicitud de cotización — NP Solutions`,
      ``,
      `Nombre: ${nombre}`,
      `Empresa / Marmolería: ${empresa || '-'}`,
      `Cargo / área: ${cargo || '-'}`,
      `Correo: ${email}`,
      `Teléfono / WhatsApp: ${telefono}`,
      `Ubicación: ${ubicacion || '-'}`,
      `Servicio: ${servicio || '-'}`,
      `Material y medida: ${material || '-'}`,
      `Cantidad: ${cantidad || '-'}`,
      `Plazo deseado: ${plazo || '-'}`,
      ``,
      `Mensaje:`,
      mensaje || '(Sin mensaje adicional)',
    ].join('\n');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'NP Solutions Web <onboarding@resend.dev>',
        to: ['adm.npsolutions@gmail.com'],
        reply_to: email,
        subject: `Nueva cotización: ${servicio} — ${nombre}`,
        text: texto,
        attachments: attachments.length > 0 ? attachments : undefined,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Error Resend:', errText);
      return NextResponse.json(
        { ok: false, error: 'No se pudo enviar el correo. Probá nuevamente.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Error en /api/cotizacion:', err);
    return NextResponse.json(
      { ok: false, error: 'Error interno al procesar la solicitud.' },
      { status: 500 }
    );
  }
}
