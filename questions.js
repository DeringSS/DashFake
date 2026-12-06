'use strict';

/**
 * 10 preguntas basadas en la presentación UTN:
 * "Nuevas amenazas, deepfakes e ingeniería social en la era de la inteligencia artificial"
 * Estructura: 5 preguntas conceptuales de Deepfake + 5 retos interactivos "Identifica".
 */
const QUESTIONS = [
  {
    id: 1,
    type: 'concept',
    badge: 'CONCEPTO DEEPFAKE',
    durationSec: 30,
    prompt: '¿Qué es un deepfake en ciberseguridad?',
    options: [
      'Un virus que borra archivos del disco duro automáticamente',
      'Audio, imagen o video generado con IA para suplantar a una persona',
      'Un programa oficial de los bancos para validar transferencias',
      'Una extensión del navegador para bloquear anuncios falsos'
    ],
    correctIndex: 1,
    explanation:
      'Un deepfake utiliza inteligencia artificial para generar o manipular audio, imagen o video y así suplantar la identidad de una persona real.',
    slideRef: 'Diapositivas 3 y 7'
  },
  {
    id: 2,
    type: 'concept',
    badge: 'CONCEPTO DEEPFAKE',
    durationSec: 30,
    prompt:
      '¿Cuánto material de audio necesita una IA moderna para clonar la voz de un jefe o familiar?',
    options: [
      'Al menos 5 horas de grabación en un estudio profesional',
      'Solo unos pocos segundos de audio',
      'Únicamente archivos de voz enviados por correo corporativo',
      'Más de 100 llamadas telefónicas completas'
    ],
    correctIndex: 1,
    explanation:
      'Con apenas unos pocos segundos de audio (por ejemplo de redes sociales, notas de voz o videos públicos), la IA puede imitar la voz de alguien cercano.',
    slideRef: 'Diapositiva 7'
  },
  {
    id: 3,
    type: 'concept',
    badge: 'CONCEPTO DEEPFAKE',
    durationSec: 30,
    prompt:
      '¿Cuáles son los tres tipos principales de deepfake usados en ataques digitales?',
    options: [
      'Spam masivo, firewall abierto y contraseña débil',
      'Video falso, voz clonada e imagen alterada',
      'Correo cifrado, copia de seguridad y doble factor',
      'Antivirus falso, cable USB infectado y Wi-Fi público'
    ],
    correctIndex: 1,
    explanation:
      'Los ataques con deepfake se apoyan principalmente en video falso (rostro y gestos), voz clonada e imagen o documentos alterados.',
    slideRef: 'Diapositiva 7'
  },
  {
    id: 4,
    type: 'concept',
    badge: 'CONCEPTO DEEPFAKE',
    durationSec: 30,
    prompt:
      '¿Por qué los deepfakes resultan tan peligrosos para personas y empresas?',
    options: [
      'Porque consumen toda la batería del teléfono en segundos',
      'Porque solo funcionan si la víctima apaga su antivirus',
      'Porque parecen reales al usar rostro o voz de confianza para ordenar pagos falsos o dañar reputaciones',
      'Porque cambian el idioma del sistema operativo sin permiso'
    ],
    correctIndex: 2,
    explanation:
      'Su mayor peligro es la credibilidad: imitan a alguien de confianza para autorizar pagos o transferencias falsas y comprometer reputaciones.',
    slideRef: 'Diapositiva 7'
  },
  {
    id: 5,
    type: 'concept',
    badge: 'BUENAS PRÁCTICAS',
    durationSec: 30,
    prompt:
      'Según las buenas prácticas digitales, ¿qué es lo primero que debes hacer ante una solicitud urgente que podría ser un deepfake?',
    options: [
      'Transferir primero un monto pequeño para probar si es real',
      'Responder el mismo mensaje pidiendo que juren su identidad',
      'Detenerse, no interactuar y verificar por otro canal oficial conocido',
      'Reenviar el audio o enlace a todo el grupo para preguntar'
    ],
    correctIndex: 2,
    explanation:
      'La regla de oro: detenerse y analizar, no interactuar con el ataque y verificar siempre por otro canal oficial ya conocido antes de actuar.',
    slideRef: 'Diapositiva 10'
  },
  {
    id: 6,
    type: 'identify',
    badge: 'IDENTIFICA · AUDIO',
    durationSec: 40,
    prompt:
      'Escucha esta nota de voz sospechosa. ¿Qué señales de contexto delatan un posible deepfake?',
    media: {
      kind: 'audio',
      platform: 'WhatsApp · Nota de voz reenviada',
      sender: '+506 8941-XXXX · "Tu Jefe (Número nuevo)"',
      time: 'Hace 1 min',
      durationLabel: '0:09',
      speechText:
        'Hola, cambié de número hoy. Necesito que hagas una transferencia urgente a esta cuenta nueva ahora mismo, por favor mantenlo en secreto y no le comentes a nadie.',
      transcript:
        '"Hola, cambié de número hoy. Necesito que hagas una transferencia urgente a esta cuenta nueva ahora mismo, por favor mantenlo en secreto y no le comentes a nadie."'
    },
    options: [
      'Solo que el audio dure nueve segundos',
      'Urgencia, exigencia de secreto, cambio de cuenta y cambio de canal',
      'Que el jefe salude diciendo "Hola" al inicio del audio',
      'Que el mensaje llegue por WhatsApp en lugar de correo'
    ],
    correctIndex: 1,
    explanation:
      'Aunque la voz suene idéntica, el contexto delata el deepfake: presión de urgencia, petición de secreto, nueva cuenta bancaria y cambio repentino de número o canal.',
    slideRef: 'Diapositivas 5, 7 y 8'
  },
  {
    id: 7,
    type: 'identify',
    badge: 'IDENTIFICA · VIDEOLLAMADA',
    durationSec: 40,
    prompt:
      'Observa la videollamada simulada. ¿Qué señales visuales delatan un deepfake de video?',
    media: {
      kind: 'videocall',
      caller: 'Gerencia General — En vivo',
      status: 'Conexión inestable · Cámara con filtro IA',
      banner: '"Aprueba este pago confidencial ya, estoy en reunión"',
      clues: [
        'Contorno facial borroso',
        'Parpadeo irregular',
        'Sombras inconsistentes'
      ]
    },
    options: [
      'Que la persona use camisa formal durante la llamada',
      'Que la videollamada tenga un botón rojo para colgar',
      'Bordes del rostro borrosos, parpadeo raro e iluminación o sombras inconsistentes',
      'Que aparezca el nombre del contacto en la parte superior'
    ],
    correctIndex: 2,
    explanation:
      'En imagen y video deepfake hay fallos técnicos delatores: bordes faciales difusos o temblorosos, parpadeo poco natural e iluminación o sombras que no coinciden con el fondo.',
    slideRef: 'Diapositiva 8'
  },
  {
    id: 8,
    type: 'identify',
    badge: 'IDENTIFICA · LLAMADA VISHING',
    durationSec: 40,
    prompt:
      'En esta llamada fraudulenta con voz clonada, ¿qué características del audio delatan a la IA?',
    media: {
      kind: 'vishing',
      caller: 'Soporte / Dirección Financiera',
      subtitle: 'Llamada entrante · +506 2200-XXXX',
      speechText:
        'Buenas... necesitamos confirmar su código... de verificación ahora. No hay tiempo... para preguntas de seguridad.',
      transcript:
        '"Buenas... necesitamos confirmar su código... de verificación ahora. No hay tiempo... para preguntas."',
      traits: [
        'Ritmo plano y robótico',
        'Pausas antinaturales',
        'Cero ruido de fondo',
        'Evade preguntas directas'
      ]
    },
    options: [
      'Ritmo plano, pausas extrañas, ausencia de ruido de fondo y respuestas evasivas',
      'Que la persona hable con voz clara y use lenguaje formal',
      'Que la llamada dure menos de cinco minutos',
      'Que el identificador muestre un número de teléfono fijo'
    ],
    correctIndex: 0,
    explanation:
      'Al analizar un audio sospechoso busca pistas de síntesis de voz: entonación plana, pausas raras entre palabras, silencio absoluto sin ambiente y evasivas al preguntarle detalles.',
    slideRef: 'Diapositivas 6 y 8'
  },
  {
    id: 9,
    type: 'identify',
    badge: 'IDENTIFICA · MENSAJE E IMAGEN',
    durationSec: 40,
    prompt:
      'Analiza este mensaje e imagen adjunta. ¿Qué combinación de señales de alerta aparece?',
    media: {
      kind: 'smishing',
      sender: 'Notificación SMS / WhatsApp (+1 809-XXX-XXXX)',
      message:
        '⚠️ AVISO URGENTE: Su paquete y cuenta fueron retenidos. Pague ₡1.500 o confirme sus datos en banc0cr-app.com en menos de 2 horas.',
      docTitle: 'FACTURA OFISIAL · PAGO INMEDAITO',
      docAmount: '₡1.500 / Cuenta bloqueada',
      docNote: 'Logo distorsionado · sello recortado · errores ortográficos'
    },
    options: [
      'Es una promoción legítima porque el monto es pequeño',
      'Smishing con enlace falso (banc0cr-app.com), urgencia e imagen alterada con errores',
      'Una actualización normal del banco para mejorar el diseño del logo',
      'Un correo certificado libre de riesgo por usar colones (₡)'
    ],
    correctIndex: 1,
    explanation:
      'Combina smishing (remitente desconocido, urgencia extrema de 2 horas, cobro pequeño y dominio trampa banc0cr-app.com) con una imagen/documento alterado con logos raros y mala ortografía.',
    slideRef: 'Diapositivas 5, 7 y 9'
  },
  {
    id: 10,
    type: 'identify',
    badge: 'IDENTIFICA · ACCIÓN CORRECTA',
    durationSec: 40,
    prompt:
      'Un supuesto superior en videollamada (rostro borroso) te exige un código SMS y acceso remoto. ¿Qué debes hacer?',
    media: {
      kind: 'videocall_authority',
      caller: 'Director TI / Falsa Autoridad',
      status: 'Presión extrema · Cámara con artefactos de borde',
      banner:
        '"¡Es una orden urgente! Dictame ya el código SMS de 6 dígitos y autorizá el control remoto."',
      clues: [
        'Pide código 2FA / SMS',
        'Exige control remoto',
        'Amenaza o presiona para no verificar'
      ]
    },
    options: [
      'Compartir el código rápido para no quedar mal con la jefatura',
      'Instalar el programa de control remoto solo por dos minutos',
      'Colgar sin compartir códigos ni dar acceso, verificar por canal oficial y reportar de inmediato',
      'Enviar una foto de tu tarjeta para demostrar que sí eres tú'
    ],
    correctIndex: 2,
    explanation:
      'Ninguna autoridad ni entidad seria pide códigos SMS/2FA ni control remoto bajo presión. Cuelga, verifica llamando al contacto o canal oficial conocido y reporta el incidente.',
    slideRef: 'Diapositivas 6 y 10'
  }
];

module.exports = {
  QUESTIONS
};
