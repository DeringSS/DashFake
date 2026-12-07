'use strict';

/**
 * 10 preguntas ágiles y prácticas basadas únicamente en PhishingDeepFake.pdf:
 * - Q1-Q5: situaciones conceptuales y buenas prácticas (30 s)
 * - Q6-Q10: simulaciones educativas realistas (mezcla de casos fraudulentos y legítimos, 40 s)
 */
const QUESTIONS = [
  {
    id: 1,
    type: 'concept',
    badge: 'CONCEPTO · INGENIERÍA SOCIAL',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Un aviso falso convence a Ana de ingresar su clave en un portal. ¿Qué técnica usa?',
    options: [
      'Fuerza bruta automática sobre contraseñas',
      'Fallo del servidor que filtra claves en texto plano',
      'Manipulación psicológica para inducir un error',
      'Rastreo silencioso de teclado sin certificado'
    ],
    correctIndex: 2,
    explanation:
      'El phishing usa ingeniería social: manipula psicológicamente a la persona para que cometa acciones que exponen sus datos.',
    pdfSection: '¿Qué es el Phishing? (Diapositiva 4)',
    slideRef: '¿Qué es el Phishing? (Diapositiva 4)',
    signals: [
      'Aprovecha la confianza o un descuido cotidiano, no un ataque técnico directo.',
      'Busca que la persona entregue sus credenciales voluntariamente.'
    ]
  },
  {
    id: 2,
    type: 'concept',
    badge: 'CONCEPTO · SMISHING',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Llega un SMS cobrando ₡1.500 con enlace bit.ly. ¿Para qué acortan el enlace?',
    options: [
      'Ocultar el destino real y evitar su revisión',
      'Acelerar descargas en redes móviles lentas',
      'Comprimir el certificado digital del navegador web',
      'Evitar cobros extra por mensajes de texto largos'
    ],
    correctIndex: 0,
    explanation:
      'En smishing se usan acortadores (bit.ly, tinyurl) para esconder el dominio verdadero junto con cobros bajos como ₡1.500.',
    pdfSection: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    slideRef: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    signals: [
      'Los acortadores impiden ver si la URL pertenece a la empresa real.',
      'Usan montos pequeños para aparentar bajo riesgo y apurar el clic.'
    ]
  },
  {
    id: 3,
    type: 'concept',
    badge: 'CONCEPTO · CLONACIÓN VOCAL',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Un jefe sube audios de 20 s en redes abiertas. ¿Qué riesgo facilita ese material?',
    options: [
      'Deducir horarios internos y claves desde esos clips',
      'Abrir su buzón corporativo con biometría',
      'Alterar los metadatos del sitio web corporativo',
      'Clonar su voz con apenas unos segundos de audio'
    ],
    correctIndex: 3,
    explanation:
      'Con pocos segundos de audio público, una IA puede imitar la voz de un jefe o familiar para pedir transferencias o datos.',
    pdfSection: 'Deepfake: videos y voces falsas (Diapositiva 7)',
    slideRef: 'Deepfake: videos y voces falsas (Diapositiva 7)',
    signals: [
      'Clips breves en redes bastan para entrenar una voz clonada.',
      'Una voz familiar no garantiza legitimidad si cambia el procedimiento.'
    ]
  },
  {
    id: 4,
    type: 'concept',
    badge: 'CONCEPTO · DETECCIÓN VISUAL',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Un video pide cambiar una cuenta bancaria. ¿Qué pista delata un deepfake visual?',
    options: [
      'Uso de cámara frontal desde un ángulo elevado',
      'Bordes borrosos, parpadeo y sombras raras',
      'Ligera compresión de archivo al reenviar por chat',
      'Falta de logo corporativo en la esquina'
    ],
    correctIndex: 1,
    explanation:
      'Los deepfakes visuales suelen mostrar contornos del rostro borrosos, parpadeo extraño e iluminación o sombras inconsistentes.',
    pdfSection: 'Cómo detectar un deepfake (Diapositiva 8)',
    slideRef: 'Cómo detectar un deepfake (Diapositiva 8)',
    signals: [
      'Bordes faciales difusos y frecuencia de parpadeo poco natural.',
      'Sombras o iluminación que no coinciden con el entorno.'
    ]
  },
  {
    id: 5,
    type: 'concept',
    badge: 'BUENAS PRÁCTICAS',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Soporte pide control remoto urgente antes del cierre. ¿Qué debes hacer primero?',
    options: [
      'Dar acceso en solo lectura bajo supervisión',
      'Pedir foto de su carné laboral en ese mismo chat',
      'Enviar solo tu usuario y esperar reinicio',
      'Frenar, verificar por canal oficial y reportar'
    ],
    correctIndex: 3,
    explanation:
      'Ninguna entidad seria pide instalar control remoto bajo presión. Detente, verifica por un canal oficial conocido y reporta.',
    pdfSection: 'Buenas prácticas digitales (Diapositiva 10)',
    slideRef: 'Buenas prácticas digitales (Diapositiva 10)',
    signals: [
      'Detenerse y validar por el teléfono o portal oficial ya conocido.',
      'Cortar el contacto sospechoso y reportar de inmediato.'
    ]
  },
  {
    id: 6,
    type: 'identify',
    badge: 'IDENTIFICA · LLAMADA DE VOZ',
    durationSec: 40,
    verdictType: 'fraud',
    prompt: 'Contesta a Sofía (Banco Aurora). ¿Cómo evalúas esta llamada?',
    media: {
      kind: 'voice_call',
      simulationLabel: 'Simulación educativa',
      caller: 'Sofía Vargas',
      role: 'Monitoreo y Prevención · Banco Aurora',
      phone: '+506 2000-4182',
      callerId: 'caller-1',
      audioSrc: '/assets/audio/call-1.mp3',
      durationLabel: '0:27',
      transcript:
        'Buenas tardes, eh... le habla Sofía Vargas del área de monitoreo de Banco Aurora. Mire, le llamo rapidito porque nos saltó un cargo inusual en su tarjeta hace unos minutos... nada grave todavía, pero sí ocupamos bloquearlo antes del cierre del sistema. Para anularlo desde aquí, le acabo de enviar un código de seis dígitos por mensaje de texto; ¿me lo puede dictar apenas le llegue, por favor?'
    },
    options: [
      'Vishing: pide código SMS con apuro sin validar',
      'Segura: el banco pide ese PIN para anular cargos',
      'Legítima: desde un número fijo local no hay riesgo',
      'Riesgosa solo si además pide tu clave web'
    ],
    correctIndex: 0,
    explanation:
      'Aunque el tono sea cordial, pedir códigos SMS por teléfono con apuro para "anular" cargos es un ataque típico de vishing.',
    pdfSection: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    slideRef: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    signals: [
      'Pide dictar un código SMS/2FA para supuestamente anular un movimiento.',
      'Usa el "cierre del sistema" como presión para evitar que verifiques.'
    ]
  },
  {
    id: 7,
    type: 'identify',
    badge: 'IDENTIFICA · CORREO ELECTRÓNICO',
    durationSec: 40,
    verdictType: 'legit',
    prompt: 'Revisa remitente y contenido del correo. ¿Cómo lo clasificas?',
    media: {
      kind: 'email_sim',
      simulationLabel: 'Simulación educativa',
      fromName: 'Avisos Cooperativa Brisa',
      fromEmail: 'avisos@cooperativabrisa.cr',
      toEmail: 'socios@empresa-ficticia.cr',
      subject: 'Mantenimiento programado · domingo 02:00 a 04:00 h',
      timestamp: 'Hoy · 10:14',
      body:
        'Estimado asociado: este domingo habrá mantenimiento en nuestra plataforma de 02:00 a 04:00 h. Este correo es solo informativo: no trae enlaces, adjuntos ni pide claves. Si ocupa ayuda, ingrese desde su app habitual o llame al número de su tarjeta.',
      referenceNote: 'Dominio institucional ficticio: cooperativabrisa.cr'
    },
    options: [
      'Phishing, por avisar mantenimiento en madrugada',
      'Legítimo: dominio oficial, sin links ni datos',
      'Fraude: los bancos no notifican cortes por correo',
      'Sospechoso por no llevar tu nombre real'
    ],
    correctIndex: 1,
    explanation:
      'Este correo legítimo coincide con el dominio oficial ficticio, no incluye enlaces ni adjuntos raros y no solicita claves ni dinero.',
    pdfSection: 'Cómo identificar una amenaza (Diapositiva 9)',
    slideRef: 'Cómo identificar una amenaza (Diapositiva 9)',
    signals: [
      'Remitente coherente con el dominio oficial (cooperativabrisa.cr).',
      'Sin enlaces externos, sin archivos inesperados ni solicitud de datos.'
    ]
  },
  {
    id: 8,
    type: 'identify',
    badge: 'IDENTIFICA · VOZ CLONADA',
    durationSec: 40,
    verdictType: 'fraud',
    prompt: 'Escucha al supuesto gerente Andrés. ¿Qué pistas delatan fraude?',
    media: {
      kind: 'voice_call',
      simulationLabel: 'Simulación educativa',
      caller: 'Andrés Méndez',
      role: 'Dirección Financiera · Grupo Solís',
      phone: '+506 8000-7391',
      callerId: 'caller-2',
      audioSrc: '/assets/audio/call-2.mp3',
      durationLabel: '0:29',
      transcript:
        'Hola, ¿qué tal? Soy Andrés... mirá, te llamo desde este número alterno porque mi línea principal se quedó sin señal aquí en la reunión. Ocupo un favor rápido con el proveedor de logística: cambiaron la cuenta bancaria esta mañana y ocupan el depósito hoy mismo antes de las cuatro. Por favor manejalo solo vos por ahora para no atrasar el cierre; ahorita te paso la cuenta nueva por mensaje.'
    },
    options: [
      'Mencionar al proveedor habitual antes del cierre',
      'Llamar en jornada laboral desde una reunión',
      'Otro número, cuenta nueva, apuro y secreto',
      'Hablar cercano sin leer cédula jurídica'
    ],
    correctIndex: 2,
    explanation:
      'Aunque la voz suene cercana, la combinación de otro número, cambio de cuenta bancaria, urgencia y secreto delata el deepfake.',
    pdfSection: 'Cómo detectar un deepfake (Diapositiva 8)',
    slideRef: 'Cómo detectar un deepfake (Diapositiva 8)',
    signals: [
      'Cambio de número excusándose con falta de señal.',
      'Cuenta bancaria nueva para transferir el mismo día sin consultar a otros.'
    ]
  },
  {
    id: 9,
    type: 'identify',
    badge: 'IDENTIFICA · MENSAJE SUTIL',
    durationSec: 40,
    verdictType: 'fraud',
    prompt: 'Sin errores de ortografía, ¿qué señales revelan este SMS fraudulento?',
    media: {
      kind: 'message_sim',
      simulationLabel: 'Simulación educativa',
      platform: 'Mensajería SMS',
      sender: 'Envíos NubeCR · +506 7000-9244',
      timestamp: '13:42',
      message:
        'Su envío #NB-4821 tiene un ajuste pendiente de ₡1.500. Para entrega hoy antes de las 15:00 h, confirme en: envios-nubecr.net/reprogramar',
      referenceNote: 'Sitio web oficial ficticio: nubecr.cr'
    },
    options: [
      'Indicar hora límite a las tres de hoy',
      'Usar un código de envío alfanumérico corto',
      'Mandar notificación por SMS en vez de carta física',
      'Cobro de ₡1.500, apuro y envios-nubecr.net'
    ],
    correctIndex: 3,
    explanation:
      'El cobro bajo de ₡1.500, el límite antes de las 15:00 h y el dominio alterado envios-nubecr.net revelan el smishing.',
    pdfSection: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    slideRef: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    signals: [
      'Dominio alterado (envios-nubecr.net en lugar del oficial nubecr.cr).',
      'Cobro pequeño de ₡1.500 con plazo corto desde un remitente móvil.'
    ]
  },
  {
    id: 10,
    type: 'identify',
    badge: 'IDENTIFICA · LLAMADA DE SOPORTE',
    durationSec: 40,
    verdictType: 'legit',
    prompt: 'Escucha a Daniela de Mesa de Ayuda TI. ¿Qué indica el protocolo?',
    media: {
      kind: 'voice_call',
      simulationLabel: 'Simulación educativa',
      caller: 'Daniela Rojas',
      role: 'Mesa de Ayuda TI · Industrias Solís',
      phone: '+506 2000-2400',
      callerId: 'caller-3',
      audioSrc: '/assets/audio/call-3.mp3',
      durationLabel: '0:25',
      transcript:
        'Hola, buenas tardes. Te habla Daniela Rojas de la mesa de ayuda de Industrias Solís, en seguimiento al tiquete que abriste ayer sobre el acceso al correo. Eh... solo te aviso que ya habilitamos el restablecimiento desde el portal interno habitual. No ocupo tu contraseña ni instalar ningún programa; cuando tengas un chance entrás directo a la intranet y completás el cambio desde ahí, ¿de acuerdo?'
    },
    options: [
      'Legítima: sigue tu tiquete y remite a intranet',
      'Fraude: toda llamada de soporte busca engañar',
      'Riesgosa: mesas de ayuda no avisan cierres por voz',
      'Dudosa si no te pide un código SMS al final'
    ],
    correctIndex: 0,
    explanation:
      'Un soporte legítimo da seguimiento a tu tiquete sin pedir claves, códigos ni control remoto, y te remite a la intranet habitual.',
    pdfSection: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    slideRef: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    signals: [
      'No solicita contraseñas, códigos 2FA ni acceso remoto.',
      'Remite al portal interno habitual sin apuros ni enlaces externos.'
    ]
  }
];

module.exports = {
  QUESTIONS
};
