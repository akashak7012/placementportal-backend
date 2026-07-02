import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Enable CORS
  app.enableCors();

  // 2. Global Security Headers
  app.use(helmet());

  // 3. Global Validation Pipeline
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 4. Swagger API Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('Placement Portal API')
    .setDescription('Backend API for university placement portal')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
    
  // This is the specific line that creates the /api/docs route
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // 5. Start the Application
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Backend running on: http://localhost:${port}`);
  console.log(`📄 API Docs available at: http://localhost:${port}/api/docs`);
}
bootstrap();