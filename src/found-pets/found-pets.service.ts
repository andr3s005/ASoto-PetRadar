import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FoundPet } from './entities/found-pet.entity';
import { CreateFoundPetDto } from './dto/create-found-pet.dto';
import { LostPetsService } from '../lost-pets/lost-pets.service';
import { NotificationsService } from '../notifications/notifications.service';
import { MapsService } from '../maps/maps.service';

@Injectable()
export class FoundPetsService {
  private readonly logger = new Logger(FoundPetsService.name);

  constructor(
    @InjectRepository(FoundPet)
    private readonly foundPetsRepository: Repository<FoundPet>,
    private readonly lostPetsService: LostPetsService,
    private readonly notificationsService: NotificationsService,
    private readonly mapsService: MapsService,
  ) {}

  async create(dto: CreateFoundPetDto): Promise<FoundPet> {
    try {
      const { longitude, latitude, found_date, ...rest } = dto;

      const foundPet = this.foundPetsRepository.create({
        ...rest,
        found_date: new Date(found_date),
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
      });

      const savedFoundPet = await this.foundPetsRepository.save(foundPet);
      this.logger.log(`Mascota encontrada creada con id ${savedFoundPet.id}`);

      // Búsqueda automática en un radio de 500m
      const nearbyLostPets = await this.lostPetsService.findNearby({
        longitude,
        latitude,
      });

      this.logger.log(
        `Se encontraron ${nearbyLostPets.length} mascotas perdidas en un radio de 500m`,
      );

      // Notificar a cada dueño
      for (const lostPet of nearbyLostPets) {
        try {
          const lostCoords = (lostPet as any).location
            ?.coordinates as [number, number];

          const mapUrl = this.mapsService.buildStaticMapUrl({
            lostLongitude: lostCoords?.[0],
            lostLatitude: lostCoords?.[1],
            foundLongitude: longitude,
            foundLatitude: latitude,
          });

          await this.notificationsService.sendLostPetMatchNotification({
            to: lostPet.owner_email,
            lostPet: {
              id: lostPet.id,
              name: lostPet.name,
              species: lostPet.species,
              breed: lostPet.breed,
              color: lostPet.color,
              size: lostPet.size,
              description: lostPet.description,
              photo_url: lostPet.photo_url,
              owner_name: lostPet.owner_name,
              owner_email: lostPet.owner_email,
              owner_phone: lostPet.owner_phone,
              address: lostPet.address,
              lost_date: new Date(lostPet.lost_date),
            },
            foundPet: {
              id: savedFoundPet.id,
              species: savedFoundPet.species,
              breed: savedFoundPet.breed,
              color: savedFoundPet.color,
              size: savedFoundPet.size,
              description: savedFoundPet.description,
              photo_url: savedFoundPet.photo_url,
              finder_name: savedFoundPet.finder_name,
              finder_email: savedFoundPet.finder_email,
              finder_phone: savedFoundPet.finder_phone,
              address: savedFoundPet.address,
              found_date: new Date(savedFoundPet.found_date),
            },
            mapUrl,
          });
        } catch (notificationError) {
          this.logger.error(
            `Error notificando al dueño de la mascota perdida con id ${lostPet.id}`,
            notificationError as Error,
          );
        }
      }

      return savedFoundPet;
    } catch (error) {
      this.logger.error('Error creando mascota encontrada', error as Error);
      throw error;
    }
  }

  async findAll(): Promise<FoundPet[]> {
    try {
      return await this.foundPetsRepository.find();
    } catch (error) {
      this.logger.error('Error listando mascotas encontradas', error as Error);
      throw error;
    }
  }

  async findOne(id: number): Promise<FoundPet> {
    try {
      const pet = await this.foundPetsRepository.findOne({ where: { id } });
      if (!pet) {
        throw new NotFoundException('Mascota encontrada no encontrada');
      }
      return pet;
    } catch (error) {
      this.logger.error(
        `Error obteniendo mascota encontrada con id ${id}`,
        error as Error,
      );
      throw error;
    }
  }
}

