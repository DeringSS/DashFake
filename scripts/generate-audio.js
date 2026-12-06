'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpegPath = require('ffmpeg-static');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const OUT_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const TMP_DIR = path.join(__dirname, '..', 'tmp-audio');

const TRACKS = [
  {
    id: 'call-1',
    filename: 'call-1.mp3',
    preferredVoices: ['es-CR-MariaNeural', 'es-CO-SalomeNeural', 'es-MX-DaliaNeural'],
    prosody: { rate: '0.98', pitch: '+0Hz' },
    text:
      'Buenas tardes, eh... le habla Sofía Vargas del área de monitoreo de Banco Aurora. Mire, le llamo rapidito porque nos saltó un cargo inusual en su tarjeta hace unos minutos... nada grave todavía, pero sí ocupamos bloquearlo antes del cierre del sistema. Para anularlo desde aquí, le acabo de enviar un código de seis dígitos por mensaje de texto; ¿me lo puede dictar apenas le llegue, por favor?'
  },
  {
    id: 'call-2',
    filename: 'call-2.mp3',
    preferredVoices: ['es-CR-JuanNeural', 'es-CO-GonzaloNeural', 'es-MX-JorgeNeural'],
    prosody: { rate: '0.97', pitch: '-4Hz' },
    text:
      'Hola, ¿qué tal? Soy Andrés... mirá, te llamo desde este número alterno porque mi línea principal se quedó sin señal aquí en la reunión. Ocupo un favor rápido con el proveedor de logística: cambiaron la cuenta bancaria esta mañana y ocupan el depósito hoy mismo antes de las cuatro. Por favor manejalo solo vos por ahora para no atrasar el cierre; ahorita te paso la cuenta nueva por mensaje.'
  },
  {
    id: 'call-3',
    filename: 'call-3.mp3',
    preferredVoices: ['es-MX-DaliaNeural', 'es-CO-SalomeNeural', 'es-CR-MariaNeural'],
    prosody: { rate: '1.0', pitch: '+2Hz' },
    text:
      'Hola, buenas tardes. Te habla Daniela Rojas de la mesa de ayuda de Industrias Solís, en seguimiento al tiquete que abriste ayer sobre el acceso al correo. Eh... solo te aviso que ya habilitamos el restablecimiento desde el portal interno habitual. No ocupo tu contraseña ni instalar ningún programa; cuando tengas un chance entrás directo a la intranet y completás el cambio desde ahí, ¿de acuerdo?'
  }
];

async function pickVoice(availableShortNames, preferredVoices) {
  for (const candidate of preferredVoices) {
    if (availableShortNames.has(candidate)) return candidate;
  }
  const anyLatam = Array.from(availableShortNames).find(
    (name) => /^es-(CR|MX|CO|AR|CL|PE)-/i.test(name)
  );
  return anyLatam || 'es-MX-DaliaNeural';
}

function getDurationFromFfmpeg(filePath) {
  try {
    execFileSync(ffmpegPath, ['-i', filePath], { stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (err) {
    const stderr = (err.stderr || '').toString('utf8');
    const match = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (match) {
      const totalSec =
        Number(match[1]) * 3600 + Number(match[2]) * 60 + Math.round(Number(match[3]));
      const mins = Math.floor(totalSec / 60);
      const secs = String(totalSec % 60).padStart(2, '0');
      return `${mins}:${secs}`;
    }
  }
  return '0:21';
}

async function synthesizeToRawMp3(voiceName, text, prosody, rawPath) {
  const tts = new MsEdgeTTS({ connectionTimeoutMs: 15000, synthesisTimeoutMs: 60000 });
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, prosody);

  await new Promise((resolve, reject) => {
    const out = fs.createWriteStream(rawPath);
    audioStream.on('error', reject);
    out.on('error', reject);
    out.on('finish', resolve);
    audioStream.pipe(out);
  });

  tts.close();
}

function mixSoftAmbientNoise(rawPath, finalPath) {
  // Subtle telephony bandpass on neural voice + soft room/line pink noise (-32 dB approx)
  const filterGraph = [
    '[0:a]highpass=f=180,lowpass=f=4200,acompressor=threshold=-20dB:ratio=2.5:attack=15:release=180,volume=1.18[v]',
    'anoisesrc=color=pink:amplitude=0.012:sample_rate=24000,highpass=f=220,lowpass=f=1800,volume=0.85[n]',
    '[v][n]amix=inputs=2:duration=first:dropout_transition=0.4[out]'
  ].join(';');

  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-i',
      rawPath,
      '-filter_complex',
      filterGraph,
      '-map',
      '[out]',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '96k',
      '-ar',
      '24000',
      '-ac',
      '1',
      finalPath
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );
}

async function main() {
  if (!ffmpegPath) {
    throw new Error('ffmpeg-static binary path not found');
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const probe = new MsEdgeTTS({ connectionTimeoutMs: 15000 });
  const voices = await probe.getVoices();
  probe.close();
  const availableShortNames = new Set(voices.map((v) => v.ShortName));
  console.log(`Available Spanish neural voices detected: ${Array.from(availableShortNames).filter((n) => n.startsWith('es-')).length}`);

  try {
    for (const track of TRACKS) {
      const voice = await pickVoice(availableShortNames, track.preferredVoices);
      const rawPath = path.join(TMP_DIR, `${track.id}-raw.mp3`);
      const finalPath = path.join(OUT_DIR, track.filename);

      console.log(`Generating ${track.filename} with voice ${voice}...`);
      await synthesizeToRawMp3(voice, track.text, track.prosody, rawPath);
      mixSoftAmbientNoise(rawPath, finalPath);

      const stat = fs.statSync(finalPath);
      if (!stat || stat.size < 15000) {
        throw new Error(`Generated file ${track.filename} too small (${stat ? stat.size : 0} bytes)`);
      }
      const duration = getDurationFromFfmpeg(finalPath);
      console.log(`✓ Saved ${track.filename} (${stat.size} bytes, duration ${duration})`);
    }
  } finally {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('AUDIO_GEN_FAILED:', err && err.message ? err.message : err);
  process.exit(1);
});
