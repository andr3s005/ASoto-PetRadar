import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LostPet } from './entities/lost-pet.entity';
import { CreateLostPetDto } from './dto/create-lost-pet.dto';
import { UpdateLostPetDto } from './dto/update-lost-pet.dto';

@Injectable()
export class LostPetsService {
  private readonly logger = new Logger(LostPetsService.name);

  constructor(
    @InjectRepository(LostPet)
    private readonly lostPetsRepository: Repository<LostPet>,
  ) {}

  async create(dto: CreateLostPetDto): Promise<LostPet> {
    try {
      const { longitude, latitude, lost_date, is_active, ...rest } = dto;
      const lostPet = this.lostPetsRepository.create({
        ...rest,
        lost_date: new Date(lost_date),
        is_active: is_active ?? true,
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
      });
      const saved = await this.lostPetsRepository.save(lostPet);
      this.logger.log(`Mascota perdida creada con id ${saved.id}`);
      return saved;
    } catch (error) {
      this.logger.error('Error creando mascota perdida', error as Error);
      throw error;
    }
  }

  // ✅ GET /lost-pets — solo activas (para caché Redis)
  async findAllActive(): Promise<LostPet[]> {
    try {
      return await this.lostPetsRepository.find({
        where: { is_active: true },
        order: { created_at: 'DESC' },
      });
    } catch (error) {
      this.logger.error('Error listando mascotas perdidas', error as Error);
      throw error;
    }
  }

  async findOne(id: number): Promise<LostPet> {
    try {
      const pet = await this.lostPetsRepository.findOne({ where: { id } });
      if (!pet) throw new NotFoundException('Mascota perdida no encontrada');
      return pet;
    } catch (error) {
      this.logger.error(`Error obteniendo mascota perdida con id ${id}`, error as Error);
      throw error;
    }
  }

  // ✅ Búsqueda por radio 500m — usado por found-pets al crear
  async findNearby(params: {
    longitude: number;
    latitude: number;
  }): Promise<(LostPet & { distance: number })[]> {
    const { longitude, latitude } = params;
    try {
      const sql = `
        SELECT *,
          ST_Distance(
            location::geography,
            ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
          ) AS distance
        FROM lost_pets
        WHERE is_active = true
          AND ST_DWithin(
            location::geography,
            ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
            500
          )
        ORDER BY distance ASC;
      `;
      const results = await this.lostPetsRepository.query(sql);
      return results as (LostPet & { distance: number })[];
    } catch (error) {
      this.logger.error('Error buscando mascotas perdidas cercanas (500m)', error as Error);
      throw error;
    }
  }

  async update(id: number, updateLostPetDto: UpdateLostPetDto): Promise<LostPet> {
    const pet = await this.findOne(id);
    if (updateLostPetDto.latitude && updateLostPetDto.longitude) {
      (updateLostPetDto as any).location = {
        type: 'Point',
        coordinates: [updateLostPetDto.longitude, updateLostPetDto.latitude],
      };
    }
    Object.assign(pet, updateLostPetDto);
    return this.lostPetsRepository.save(pet);
  }

  async deactivate(id: number): Promise<LostPet> {
    try {
      const pet = await this.findOne(id);
      pet.is_active = false;
      const saved = await this.lostPetsRepository.save(pet);
      this.logger.log(`Mascota perdida desactivada con id ${id}`);
      return saved;
    } catch (error) {
      this.logger.error(`Error desactivando mascota perdida con id ${id}`, error as Error);
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    await this.lostPetsRepository.delete(id);
  }
}