import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LostPetsModule } from './lost-pets/lost-pets.module';
import { FoundPetsModule } from './found-pets/found-pets.module';
import { MapsModule } from './maps/maps.module';
import { NotificationsModule } from './notifications/notifications.module';
import { LostPet } from './lost-pets/entities/lost-pet.entity';
import { FoundPet } from './found-pets/entities/found-pet.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const logger = new Logger('TypeOrmConfig');
        const host = config.get<string>('DB_HOST');
        const port = config.get<number>('DB_PORT');
        const username = config.get<string>('DB_USERNAME');
        const database = config.get<string>('DB_DATABASE');
        const password = config.get<string>('DB_PASSWORD');

        logger.log(
          `DB config => host=${host} port=${port} user=${username} db=${database}`,
        );
        logger.log(
          `DB password => set=${Boolean(password)} length=${password?.length ?? 0}`,
        );

        return {
          type: 'postgres',
          host,
          port,
          username,
          password,
          database,
          entities: [LostPet, FoundPet],
          synchronize: true,
        };
      },
    }),
    LostPetsModule,
    FoundPetsModule,
    MapsModule,
    NotificationsModule,
  ],
})
export class AppModule {}
