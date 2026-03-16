import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MapsService {
  private readonly logger = new Logger(MapsService.name);
  private readonly mapboxToken: string;

  constructor(private readonly configService: ConfigService) {
    this.mapboxToken = this.configService.get<string>('MAPBOX_TOKEN') ??'';
    if (!this.mapboxToken) {
      throw new Error('MAPBOX_TOKEN no está definido en las variables de entorno');
    }
  }

  /**
   * Construye la URL de un mapa estático de Mapbox con:
   * - Marcador rojo (perdido)
   * - Marcador verde (encontrado)
   * - Bounding box que incluya ambos puntos con un margen
   *
   * IMPORTANTE: el orden SIEMPRE es LONGITUDE, LATITUDE.
   */
  buildStaticMapUrl(params: {
    lostLongitude: number;
    lostLatitude: number;
    foundLongitude: number;
    foundLatitude: number;
  }): string | null {
    try {
      const {
        lostLongitude,
        lostLatitude,
        foundLongitude,
        foundLatitude,
      } = params;

      const baseUrl =
        'https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/';

      const redMarker = `pin-l+ff0000(${lostLongitude},${lostLatitude})`;
      const greenMarker = `pin-l+00ff00(${foundLongitude},${foundLatitude})`;

      const minLng = Math.min(lostLongitude, foundLongitude);
      const maxLng = Math.max(lostLongitude, foundLongitude);
      const minLat = Math.min(lostLatitude, foundLatitude);
      const maxLat = Math.max(lostLatitude, foundLatitude);

      const lngPadding = (maxLng - minLng || 0.01) * 0.3;
      const latPadding = (maxLat - minLat || 0.01) * 0.3;

      const bboxMinLng = minLng - lngPadding;
      const bboxMinLat = minLat - latPadding;
      const bboxMaxLng = maxLng + lngPadding;
      const bboxMaxLat = maxLat + latPadding;

      const boundingBox = `${bboxMinLng},${bboxMinLat},${bboxMaxLng},${bboxMaxLat}`;

      const size = '600x400@2x';

      const url = `${baseUrl}${redMarker},${greenMarker}/${boundingBox}/${size}.png?access_token=${this.mapboxToken}`;

      return url;
    } catch (error) {
      this.logger.error('Error generando URL de mapa estático de Mapbox', error as Error);
      return null;
    }
  }
}

