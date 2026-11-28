const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand
} = require('@aws-sdk/client-s3');

// 'local' (desarrollo) o 's3' (producción)
const DRIVER = (process.env.STORAGE_DRIVER || 'local').toLowerCase();

// Prefijo (clave) dentro del bucket. Coincide con la URL pública guardada en la BD.
const PREFIJO_S3 = 'uploads/imagenes/';

const DIRECTORIO_IMAGENES = path.join(process.cwd(), 'uploads', 'imagenes');

let clienteS3 = null;

if (DRIVER === 's3') {
  if (!process.env.S3_BUCKET || !process.env.AWS_REGION) {
    throw new Error('Con STORAGE_DRIVER=s3 debes definir S3_BUCKET y AWS_REGION.');
  }
  // Las credenciales las aporta el rol IAM de la instancia EC2.
  clienteS3 = new S3Client({ region: process.env.AWS_REGION });
} else if (DRIVER !== 'local') {
  throw new Error('STORAGE_DRIVER debe ser "local" o "s3".');
}

const generarNombreArchivo = (extension) => {
  return `${crypto.randomUUID()}.${extension}`;
};

const guardarImagen = async (archivo) => {
  if (!archivo || !archivo.buffer) {
    throw new Error('No se recibió una imagen válida.');
  }

  const nombreArchivo = generarNombreArchivo(archivo.extension);

  const hash = crypto
    .createHash('sha256')
    .update(archivo.buffer)
    .digest('hex');

  if (DRIVER === 's3') {
    await clienteS3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: PREFIJO_S3 + nombreArchivo,
      Body: archivo.buffer,
      ContentType: archivo.mimetype,
      // Los nombres son UUID únicos: el contenido nunca cambia.
      CacheControl: 'public, max-age=31536000, immutable'
    }));
  } else {
    await fs.mkdir(DIRECTORIO_IMAGENES, { recursive: true });
    await fs.writeFile(
      path.join(DIRECTORIO_IMAGENES, nombreArchivo),
      archivo.buffer,
      { flag: 'wx' }
    );
  }

  return {
    nombreArchivo,
    url: `/uploads/imagenes/${nombreArchivo}`,
    hash
  };
};

const eliminarImagen = async (nombreArchivo) => {
  // Evitar rutas externas o manipulación de directorios
  if (
    typeof nombreArchivo !== 'string' ||
    path.basename(nombreArchivo) !== nombreArchivo
  ) {
    throw new Error('Nombre de archivo no válido.');
  }

  if (DRIVER === 's3') {
    // DeleteObject no falla si la clave no existe.
    await clienteS3.send(new DeleteObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: PREFIJO_S3 + nombreArchivo
    }));
    return;
  }

  try {
    await fs.unlink(path.join(DIRECTORIO_IMAGENES, nombreArchivo));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
};

module.exports = {
  guardarImagen,
  eliminarImagen
};
