export interface LostPetEmailData {
  id: number;
  name: string;
  species: string;
  breed: string;
  color: string;
  size: string;
  description: string;
  photo_url?: string | null;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  address: string;
  lost_date: Date;
}

export interface FoundPetEmailData {
  id: number;
  species: string;
  breed?: string | null;
  color: string;
  size: string;
  description: string;
  photo_url?: string | null;
  finder_name: string;
  finder_email: string;
  finder_phone: string;
  address: string;
  found_date: Date;
}

export function buildMatchEmailTemplate(
  lostPet: LostPetEmailData,
  foundPet: FoundPetEmailData,
  mapUrl?: string | null,
): string {
  const safeMapUrl =
    mapUrl ??
    'https://via.placeholder.com/600x400.png?text=Mapa+no+disponible';

  const lostPhoto = lostPet.photo_url ?? '';
  const foundPhoto = foundPet.photo_url ?? '';

  return `
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Coincidencia de mascota en PetRadar</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #f5f9f6;
        margin: 0;
        padding: 0;
      }
      .container {
        max-width: 700px;
        margin: 0 auto;
        background-color: #ffffff;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.06);
      }
      .header {
        background: linear-gradient(135deg, #16a34a, #22c55e);
        color: #ffffff;
        padding: 24px 20px;
        text-align: center;
      }
      .header h1 {
        margin: 0;
        font-size: 24px;
        letter-spacing: 0.03em;
      }
      .header p {
        margin: 8px 0 0;
        font-size: 14px;
      }
      .content {
        padding: 20px;
      }
      h2 {
        color: #166534;
        font-size: 18px;
        margin-top: 0;
      }
      .pet-card {
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 16px;
        margin-bottom: 16px;
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
      .pet-photo {
        flex: 0 0 120px;
      }
      .pet-photo img {
        max-width: 120px;
        border-radius: 8px;
        object-fit: cover;
      }
      .pet-details {
        flex: 1 1 200px;
        font-size: 14px;
        color: #374151;
      }
      .pet-details p {
        margin: 4px 0;
      }
      .label {
        font-weight: bold;
        color: #065f46;
      }
      .map-wrapper {
        margin: 20px 0;
        text-align: center;
      }
      .map-wrapper img {
        max-width: 100%;
        border-radius: 8px;
        border: 1px solid #d1fae5;
      }
      .footer {
        padding: 16px 20px 20px;
        font-size: 12px;
        color: #6b7280;
        border-top: 1px solid #e5e7eb;
        background-color: #f9fafb;
      }
      .footer p {
        margin: 4px 0;
      }
      @media (max-width: 600px) {
        .pet-card {
          flex-direction: column;
        }
        .pet-photo {
          text-align: center;
        }
        .pet-photo img {
          max-width: 100%;
        }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>¡Buenas noticias desde PetRadar!</h1>
        <p>Hemos encontrado una posible coincidencia cerca de la zona de pérdida.</p>
      </div>
      <div class="content">
        <h2>Tu mascota reportada como perdida</h2>
        <div class="pet-card">
          ${
            lostPhoto
              ? `<div class="pet-photo"><img src="${lostPhoto}" alt="Mascota perdida" /></div>`
              : ''
          }
          <div class="pet-details">
            <p><span class="label">Nombre:</span> ${lostPet.name}</p>
            <p><span class="label">Especie:</span> ${lostPet.species}</p>
            <p><span class="label">Raza:</span> ${lostPet.breed}</p>
            <p><span class="label">Color:</span> ${lostPet.color}</p>
            <p><span class="label">Tamaño:</span> ${lostPet.size}</p>
            <p><span class="label">Descripción:</span> ${lostPet.description}</p>
            <p><span class="label">Última vez vista en:</span> ${lostPet.address}</p>
            <p><span class="label">Fecha de pérdida:</span> ${lostPet.lost_date.toLocaleString()}</p>
          </div>
        </div>

        <h2>Mascota encontrada cerca de la zona</h2>
        <div class="pet-card">
          ${
            foundPhoto
              ? `<div class="pet-photo"><img src="${foundPhoto}" alt="Mascota encontrada" /></div>`
              : ''
          }
          <div class="pet-details">
            <p><span class="label">Especie:</span> ${foundPet.species}</p>
            <p><span class="label">Raza aproximada:</span> ${foundPet.breed ?? 'No especificada'}</p>
            <p><span class="label">Color:</span> ${foundPet.color}</p>
            <p><span class="label">Tamaño:</span> ${foundPet.size}</p>
            <p><span class="label">Descripción:</span> ${foundPet.description}</p>
            <p><span class="label">Encontrada en:</span> ${foundPet.address}</p>
            <p><span class="label">Fecha de hallazgo:</span> ${foundPet.found_date.toLocaleString()}</p>
          </div>
        </div>

        <h2>Datos de contacto de quien encontró a la mascota</h2>
        <div class="pet-card">
          <div class="pet-details">
            <p><span class="label">Nombre:</span> ${foundPet.finder_name}</p>
            <p><span class="label">Email:</span> ${foundPet.finder_email}</p>
            <p><span class="label">Teléfono:</span> ${foundPet.finder_phone}</p>
          </div>
        </div>

        <div class="map-wrapper">
          <h2>Ubicación aproximada en el mapa</h2>
          <p style="font-size: 13px; color: #4b5563; margin-bottom: 8px;">
            Este mapa muestra la zona donde se perdió tu mascota (marcador rojo) y el lugar donde fue encontrada una mascota similar (marcador verde).
          </p>
          <img src="${safeMapUrl}" alt="Mapa de ubicación de la mascota" />
        </div>
      </div>

      <div class="footer">
        <p>Este mensaje fue enviado automáticamente por PetRadar.</p>
        <p>Si consideras que esta coincidencia no corresponde a tu mascota, puedes ignorar este correo.</p>
        <p>Gracias por usar PetRadar para ayudar a reunir mascotas con sus familias.</p>
      </div>
    </div>
  </body>
</html>
  `;
}

