'use strict';

/**
 * 10 preguntas prácticas basadas únicamente en el documento:
 * PhishingDeepFake.pdf ("Nuevas amenazas, deepfakes e ingeniería social en la era de la IA")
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
      'Una colaboradora recibe un aviso muy convincente para actualizar su clave en un portal externo y decide ingresarla ahí. ¿Qué mecanismo describe esta técnica?',
    options: [
      'Un programa oculto que descifra claves mediante intentos automáticos continuos en red',
      'Una falla técnica del servidor que expone contraseñas guardadas en texto plano',
      'Manipulación psicológica para inducir una acción voluntaria que comprometa datos',
      'Un rastreo silencioso del teclado instalado tras visitar un sitio sin certificado'
    ],
    correctIndex: 2,
    explanation:
      'El phishing se apoya en la ingeniería social: manipula psicológicamente a la persona para que entregue información o realice acciones voluntarias que vulneran su seguridad.',
    pdfSection: '¿Qué es el Phishing? (Diapositiva 4)',
    slideRef: '¿Qué es el Phishing? (Diapositiva 4)',
    signals: [
      'Explota la confianza o la reacción cotidiana de la persona, no una intrusión técnica directa.',
      'Busca que la víctima entregue sus credenciales por decisión propia en un formulario externo.'
    ]
  },
  {
    id: 2,
    type: 'concept',
    badge: 'CONCEPTO · SMISHING',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Llega un mensaje de texto cobrando ₡1.500 para liberar un envío retenido, junto con un enlace acortado tipo bit.ly. ¿Por qué los atacantes usan ese formato de enlace?',
    options: [
      'Para ocultar la dirección de destino real y dificultar su revisión previa',
      'Para acelerar la descarga del comprobante sin consumir tantos datos móviles',
      'Para comprimir el certificado digital y validarlo antes en teléfonos antiguos',
      'Para evitar que el operador de telefonía cobre tarifa por mensaje largo'
    ],
    correctIndex: 0,
    explanation:
      'En el smishing se emplean enlaces acortados (como bit.ly o tinyurl) para esconder el dominio verdadero al que será redirigida la víctima, combinándolo con montos bajos como ₡1.500.',
    pdfSection: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    slideRef: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    signals: [
      'Los acortadores impiden distinguir a simple vista si el dominio pertenece a la empresa real.',
      'Suele acompañarse de un pago pequeño para aparentar bajo riesgo y apurar el clic.'
    ]
  },
  {
    id: 3,
    type: 'concept',
    badge: 'CONCEPTO · CLONACIÓN VOCAL',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Una gerencia publica cápsulas informativas de veinte segundos en redes abiertas. ¿Qué riesgo facilita este material ante técnicas de suplantación con IA?',
    options: [
      'Facilita deducir horarios internos y claves de respaldo a partir de saludos grabados',
      'Habilita el ingreso al buzón corporativo cuando el equipo usa bloqueo biométrico',
      'Permite alterar metadatos del sitio web donde se subió cada video público',
      'Aporta muestras suficientes, pues con pocos segundos de audio se imita una voz'
    ],
    correctIndex: 3,
    explanation:
      'Con apenas unos pocos segundos de audio disponible públicamente, los modelos de inteligencia artificial pueden clonar la voz de un jefe o familiar para emitir instrucciones falsas.',
    pdfSection: 'Deepfake: videos y voces falsas (Diapositiva 7)',
    slideRef: 'Deepfake: videos y voces falsas (Diapositiva 7)',
    signals: [
      'No hacen falta horas de estudio: clips cortos en redes bastan para sintetizar una voz convincente.',
      'Por eso una voz familiar no garantiza autenticidad si el pedido rompe procedimientos.'
    ]
  },
  {
    id: 4,
    type: 'concept',
    badge: 'CONCEPTO · DETECCIÓN VISUAL',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Al revisar un video breve donde un supuesto director autoriza cambiar una cuenta de proveedor, ¿qué detalle técnico ayuda a descubrir una alteración con IA?',
    options: [
      'El uso de cámara frontal en un ángulo elevado respecto al fondo de la oficina',
      'Bordes del rostro borrosos, parpadeo extraño y sombras poco consistentes',
      'Una compresión ligera que reduce la nitidez general al enviar el archivo por chat',
      'La ausencia del logotipo corporativo en la esquina superior del video'
    ],
    correctIndex: 1,
    explanation:
      'En imágenes y videos generados o alterados con IA suelen aparecer bordes faciales difusos, parpadeo poco natural e iluminación o sombras que no coinciden con la escena.',
    pdfSection: 'Cómo detectar un deepfake (Diapositiva 8)',
    slideRef: 'Cómo detectar un deepfake (Diapositiva 8)',
    signals: [
      'Pistas visuales clave: contorno del rostro borroso y frecuencia irregular de parpadeo.',
      'Inconsistencia entre la luz que ilumina la cara y las sombras del entorno.'
    ]
  },
  {
    id: 5,
    type: 'concept',
    badge: 'BUENAS PRÁCTICAS',
    durationSec: 30,
    verdictType: 'concept',
    prompt:
      'Una persona que dice ser de soporte pide instalar un programa de control remoto para resolver un incidente antes de cerrar planilla. ¿Cuál es la respuesta adecuada?',
    options: [
      'Permitir acceso temporal solo en modo lectura mientras se supervisa la pantalla',
      'Responder el mismo chat solicitando una captura del carné laboral vigente',
      'Compartir únicamente el usuario de red y esperar a que reinicie la sesión activa',
      'Detenerse sin interactuar, validar por un canal oficial conocido y reportar'
    ],
    correctIndex: 3,
    explanation:
      'Ninguna entidad seria exige software de acceso remoto bajo presión. Las buenas prácticas indican detenerse y analizar, no interactuar, confirmar por otro canal oficial y reportar de inmediato.',
    pdfSection: 'Buenas prácticas digitales (Diapositiva 10)',
    slideRef: 'Buenas prácticas digitales (Diapositiva 10)',
    signals: [
      'Paso 1 y 2: detenerse antes de actuar y verificar por un número o canal ya conocido.',
      'Paso 3 y 5: cortar la interacción sospechosa y reportar el intento al equipo encargado.'
    ]
  },
  {
    id: 6,
    type: 'identify',
    badge: 'IDENTIFICA · LLAMADA DE VOZ',
    durationSec: 40,
    verdictType: 'fraud',
    prompt:
      'Contesta la llamada entrante y analiza el procedimiento que propone la operadora. ¿Cómo evalúas este contacto?',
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
      'Es vishing: pide dictar un código SMS con apuro en lugar de validarlo en canales oficiales',
      'Es preventivo y seguro: el banco requiere ese código temporal para bloquear cargos a tiempo',
      'Es legítimo: al llamar desde un número fijo local no existe riesgo de suplantación vocal',
      'Es dudoso solo si solicita la clave completa de la banca web además del pin'
    ],
    correctIndex: 0,
    explanation:
      'Aunque el tono sea amable y calmado, pedir códigos de verificación recibidos por SMS con urgencia moderada para "anular" movimientos es un ataque clásico de vishing.',
    pdfSection: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    slideRef: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    signals: [
      'Solicita dictar un código SMS/2FA por teléfono bajo pretexto de anular un movimiento.',
      'Presiona con el "cierre del sistema" para evitar que cuelgues y llames al número oficial.',
      'Falso soporte bancario con tono cordial para no levantar sospechas inmediatas.'
    ]
  },
  {
    id: 7,
    type: 'identify',
    badge: 'IDENTIFICA · CORREO ELECTRÓNICO',
    durationSec: 40,
    verdictType: 'legit',
    prompt:
      'Revisa con cuidado el remitente y el contenido de este correo electrónico. ¿Cuál es la evaluación correcta?',
    media: {
      kind: 'email_sim',
      simulationLabel: 'Simulación educativa',
      fromName: 'Avisos Cooperativa Brisa',
      fromEmail: 'avisos@cooperativabrisa.cr',
      toEmail: 'personas.asociadas@empresa-ficticia.cr',
      subject: 'Aviso de mantenimiento programado · domingo 02:00 a 04:00 h',
      timestamp: 'Hoy · 10:14',
      body:
        'Estimada persona asociada: le informamos que este domingo realizaremos mantenimiento preventivo en nuestra plataforma en línea entre las 02:00 y 04:00 horas. Durante ese lapso el acceso permanecerá inactivo. Este correo es únicamente informativo: no incluye enlaces, archivos adjuntos ni solicitudes de claves o códigos. Si requiere soporte posterior, ingrese directamente desde su aplicación habitual o llame al número impreso en su tarjeta.',
      referenceNote: 'Dominio institucional ficticio: cooperativabrisa.cr'
    },
    options: [
      'Es phishing porque anuncia una suspensión del servicio fuera del horario de oficina',
      'Es legítimo: usa el dominio oficial, informa sin apuro y no pide datos ni enlaces',
      'Es fraudulento porque las entidades financieras no avisan mantenimientos por correo',
      'Es sospechoso porque no incluye el nombre completo del cliente ni enlace directo'
    ],
    correctIndex: 1,
    explanation:
      'No todo aviso bancario es ataque: este correo legítimo proviene del dominio oficial ficticio, no adjunta archivos ni enlaces extraños, no presiona por dinero ni pide contraseñas.',
    pdfSection: 'Cómo identificar una amenaza (Diapositiva 9)',
    slideRef: 'Cómo identificar una amenaza (Diapositiva 9)',
    signals: [
      'Remitente coherente con el dominio oficial ficticio (cooperativabrisa.cr).',
      'Sin enlaces sospechosos, sin adjuntos inesperados ni solicitud de datos personales.',
      'Redacción informativa sin presión para actuar rápido ni ofertas irreales.'
    ]
  },
  {
    id: 8,
    type: 'identify',
    badge: 'IDENTIFICA · VOZ CLONADA',
    durationSec: 40,
    verdictType: 'fraud',
    prompt:
      'Escucha la llamada del supuesto gerente financiero. ¿Qué combinación de pistas advierte un fraude con voz clonada?',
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
      'Que mencione al proveedor habitual y pida completar el trámite antes del cierre diario',
      'Que realice la llamada en horas laborales mientras asiste a una reunión externa',
      'Cambio de número, nueva cuenta bancaria, presión de tiempo y petición de reserva',
      'Que use lenguaje cercano y omita leer el número de cédula jurídica completo'
    ],
    correctIndex: 2,
    explanation:
      'Incluso si la voz suena natural y cercana, el contexto delata la suplantación: cambio repentino de canal o número, cuenta bancaria nueva, urgencia y pedido de mantenerlo en reserva.',
    pdfSection: 'Cómo detectar un deepfake (Diapositiva 8)',
    slideRef: 'Cómo detectar un deepfake (Diapositiva 8)',
    signals: [
      'Cambio de canal o número habitual excusándose con falta de señal.',
      'Cambio inesperado de cuenta bancaria para transferir el mismo día.',
      'Solicitud de manejarlo sin consultar a otros ("manejalo solo vos por ahora").'
    ]
  },
  {
    id: 9,
    type: 'identify',
    badge: 'IDENTIFICA · MENSAJE SUTIL',
    durationSec: 40,
    verdictType: 'fraud',
    prompt:
      'Aunque el mensaje está bien redactado y sin amenazas extremas, ¿qué señales revelan un intento de smishing?',
    media: {
      kind: 'message_sim',
      simulationLabel: 'Simulación educativa',
      platform: 'Mensajería SMS',
      sender: 'Envíos NubeCR · +506 7000-9244',
      timestamp: '13:42',
      message:
        'Buenas tardes. Su envío #NB-4821 presenta un ajuste pendiente de ₡1.500 por reexpedición de ruta. Para coordinar la entrega de hoy antes de las 15:00 h, confirme su dirección en: envios-nubecr.net/reprogramar',
      referenceNote: 'Sitio web oficial ficticio de la empresa: nubecr.cr'
    },
    options: [
      'Que informe la hora límite de entrega antes de las tres de la tarde',
      'Que use un número de guía alfanumérico corto dentro del primer aviso',
      'Que envíe el aviso por mensajería instantánea en lugar de enviar una carta formal',
      'Cobro pequeño para liberar envío, plazo corto y dominio envios-nubecr.net'
    ],
    correctIndex: 3,
    explanation:
      'Los mensajes actuales evitan errores ortográficos obvios. Aquí las pistas sutiles son el monto bajo de ₡1.500 para liberar la entrega, la ventana corta hasta las 15:00 h y el dominio alterno envios-nubecr.net.',
    pdfSection: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    slideRef: 'Smishing: phishing por SMS y WhatsApp (Diapositiva 5)',
    signals: [
      'Dominio ligeramente alterado: envios-nubecr.net en lugar del oficial nubecr.cr.',
      'Cobro pequeño (₡1.500) como pretexto para liberar un paquete.',
      'Ventana horaria ajustada (antes de las 15:00 h) desde un remitente móvil externo.'
    ]
  },
  {
    id: 10,
    type: 'identify',
    badge: 'IDENTIFICA · LLAMADA DE SOPORTE',
    durationSec: 40,
    verdictType: 'legit',
    prompt:
      'Atiende esta llamada de seguimiento técnico. Con base en las buenas prácticas, ¿cómo debes clasificarla?',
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
      'Legítima: da seguimiento sin pedir claves ni acceso remoto y remite al portal',
      'Fraudulenta: cualquier llamada del área de soporte técnico busca engañar al usuario',
      'Riesgosa: las mesas de ayuda no deben avisar por teléfono cuando resuelven un caso',
      'Sospechosa: solo es segura si exige dictar un código de acceso por teléfono'
    ],
    correctIndex: 0,
    explanation:
      'Un soporte técnico legítimo da seguimiento a una solicitud previa, no solicita contraseñas ni códigos 2FA, no pide instalar control remoto y dirige al canal interno ya conocido sin apuros.',
    pdfSection: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    slideRef: 'Vishing: llamadas telefónicas fraudulentas (Diapositiva 6)',
    signals: [
      'No pide contraseñas, códigos SMS ni instalación de programas de acceso remoto.',
      'Remite al usuario a su portal interno habitual sin imponer plazos ni amenazas.',
      'Corresponde al seguimiento de un tiquete previo sin desviar a enlaces externos.'
    ]
  }
];

module.exports = {
  QUESTIONS
};
