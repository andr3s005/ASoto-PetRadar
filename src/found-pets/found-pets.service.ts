import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FoundPet } from './entities/found-pet.entity';
import { LostPet } from '../lost-pets/entities/lost-pet.entity';
import { CreateFoundPetDto } from './dto/create-found-pet.dto';
import { UpdateFoundPetDto } from './dto/update-found-pet.dto';
import { LostPetsService } from '../lost-pets/lost-pets.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class FoundPetsService {
  private readonly logger = new Logger(FoundPetsService.name);

  constructor(
    @InjectRepository(FoundPet)
    private readonly foundPetRepository: Repository<FoundPet>,
    private readonly lostPetsService: LostPetsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateFoundPetDto): Promise<{
    foundPet: FoundPet;
    nearbyLostPets: (LostPet & { distance: number })[];
  }> {
    // 1 — Guardar la mascota encontrada
    const foundPet = this.foundPetRepository.create({
      ...dto,
      found_date: new Date(dto.found_date),
      location: {
        type: 'Point',
        coordinates: [dto.longitude, dto.latitude],
      },
    });
    const saved = await this.foundPetRepository.save(foundPet);
    this.logger.log(`Mascota encontrada creada con id ${saved.id}`);

    // 2 — Buscar mascotas perdidas activas en radio de 500m
    const nearbyLostPets = await this.lostPetsService.findNearby({
      longitude: dto.longitude,
      latitude: dto.latitude,
    });

    // 3 — Mandar correo al dueño de cada mascota perdida cercana
    for (const lostPet of nearbyLostPets) {
      await this.notificationsService.sendLostPetMatchNotification({
        to: lostPet.owner_email,
        lostPet: {
          name: lostPet.name,
          species: lostPet.species,
          breed: lostPet.breed,
          color: lostPet.color,
          size: lostPet.size,
          description: lostPet.description,
          address: lostPet.address,
          owner_name: lostPet.owner_name,
          owner_phone: lostPet.owner_phone,
          id: 0,
          owner_email: '',
          lost_date: lostPet.lost_date
        },
        foundPet: {
          species: saved.species,
          breed: saved.breed ?? '',
          color: saved.color,
          size: saved.size,
          description: saved.description,
          address: saved.address,
          finder_name: saved.finder_name,
          finder_phone: saved.finder_phone,
          id: 0,
          finder_email: '',
          found_date: saved.found_date
        },
        mapUrl: null,
      });
      this.logger.log(`Notificación enviada al dueño de ${lostPet.name} (${lostPet.owner_email})`);
    }

    return { foundPet: saved, nearbyLostPets };
  }

  async findAll(): Promise<FoundPet[]> {
    return this.foundPetRepository.find({ order: { created_at: 'DESC' } });
  }

  async findOne(id: number): Promise<FoundPet | null> {
    return this.foundPetRepository.findOne({ where: { id } });
  }

  async update(id: number, updateFoundPetDto: UpdateFoundPetDto): Promise<FoundPet | null> {
    const pet = await this.findOne(id);
    if (!pet) return null;
    if (updateFoundPetDto.latitude && updateFoundPetDto.longitude) {
      (updateFoundPetDto as any).location = {
        type: 'Point',
        coordinates: [updateFoundPetDto.longitude, updateFoundPetDto.latitude],
      };
    }
    Object.assign(pet, updateFoundPetDto);
    return this.foundPetRepository.save(pet);
  }

  async remove(id: number): Promise<void> {
    await this.foundPetRepository.delete(id);
  }
}