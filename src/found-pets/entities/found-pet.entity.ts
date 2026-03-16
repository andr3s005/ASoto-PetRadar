import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { PointGeometry } from '../../lost-pets/entities/lost-pet.entity';

@Entity({ name: 'found_pets' })
@Index('idx_found_pets_location', ['location'], { spatial: true })
export class FoundPet {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  species: string;

  @Column({ type: 'varchar', nullable: true })
  breed: string | null;

  @Column()
  color: string;

  @Column()
  size: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', nullable: true })
  photo_url: string | null;

  @Column()
  finder_name: string;

  @Column()
  finder_email: string;

  @Column()
  finder_phone: string;

  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  location: PointGeometry;

  @Column()
  address: string;

  @Column({ type: 'timestamp' })
  found_date: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}

