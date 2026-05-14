// ✅ Cargar .env manualmente ANTES de todo
import * as dotenv from 'dotenv';
dotenv.config();
 
// ✅ Application Insights debe inicializarse ANTES de cualquier otro import
import * as appInsights from 'applicationinsights';

const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING;
if (connectionString) {
  appInsights
    .setup(connectionString)
    .setAutoDependencyCorrelation(true)
    .setAutoCollectRequests(true)
    .setAutoCollectPerformance(true, true)
    .setAutoCollectExceptions(true)
    .setAutoCollectDependencies(true)
    .setAutoCollectConsole(true)
    .setUseDiskRetryCaching(true)
    .start();
  console.log('✅ Application Insights inicializado');
} else {
  console.warn('⚠️  APPLICATIONINSIGHTS_CONNECTION_STRING no definido, Insights desactivado');
}

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`🚀 PetRadar API corriendo en puerto ${port}`);
}
bootstrap();